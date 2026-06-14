/* ============================================
   FARMER DASHBOARD MODULE - PFDM
   ============================================ */

const FarmerDashboard = {
  getSidebar(active) {
    const links = [
      { path: '/farmer/dashboard', icon: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>', label: 'Overview' },
      { path: '/farmer/products', icon: '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/>', label: 'Products' },
      { path: '/farmer/add-product', icon: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>', label: 'Add Product' },
      { path: '/farmer/inventory', icon: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>', label: 'Inventory' },
      { path: '/farmer/orders', icon: '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>', label: 'Orders', badge: this.getPendingOrderCount() },
      { path: '/farmer/sales', icon: '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>', label: 'Sales' },
      { path: '/farmer/reviews', icon: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>', label: 'Reviews' },
      { path: '/farmer/messages', icon: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>', label: 'Messages', badge: Chat.getUnreadCount() },
      { path: '/farmer/logistics', icon: '<rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>', label: 'Logistics' },
      { path: '/farmer/profile', icon: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>', label: 'Profile' },
      { path: '/farmer/notifications', icon: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>', label: 'Notifications' },
    ];

    return `
      <div class="sidebar">
        <div class="sidebar-section">
          <h4>Farmer Dashboard</h4>
          ${links.map(l => `
            <a href="#${l.path}" class="sidebar-link ${active === l.path ? 'active' : ''}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${l.icon}</svg>
              ${l.label}
              ${l.badge ? `<span class="link-badge">${l.badge}</span>` : ''}
            </a>
          `).join('')}
        </div>
      </div>
    `;
  },

  getPendingOrderCount() {
    return LocalDB.getAll('orders').filter(o => o.farmer_id === Auth.currentUser?.id && o.status === 'pending').length;
  },

  layout(active, content) {
    if (!Auth.requireAuth(['farmer', 'admin'])) return;
    Pages.setPage(`
      <div class="dashboard-layout">
        ${this.getSidebar(active)}
        <div class="dashboard-content">
          <div class="mobile-dash-nav">
            ${['dashboard','products','add-product','inventory','orders','sales','reviews','messages','profile'].map(p => `
              <button class="${active === '/farmer/'+p ? 'active' : ''}" onclick="Router.navigate('/farmer/${p}')">${p.replace('-',' ').replace(/\b\w/g,c=>c.toUpperCase())}</button>
            `).join('')}
          </div>
          ${content}
        </div>
      </div>
    `);
  },

  render() {
    if (!Auth.requireAuth(['farmer', 'admin'])) return;
    const user = Auth.currentUser;
    const products = LocalDB.getAll('products').filter(p => p.farmer_id === user.id);
    const orders = LocalDB.getAll('orders').filter(o => o.farmer_id === user.id);
    const reviews = LocalDB.getAll('reviews').filter(r => r.farmer_id === user.id);
    const revenue = orders.filter(o => o.status !== 'cancelled').reduce((sum, o) => sum + o.total, 0);
    const pendingOrders = orders.filter(o => o.status === 'pending');
    const activeProducts = products.filter(p => p.status === 'approved');

    this.layout('/farmer/dashboard', `
      <div class="dash-header">
        <h1>Dashboard Overview</h1>
        <p>Welcome back, ${user.name}!</p>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon green">&#128176;</div>
          <div class="stat-info">
            <div class="stat-value">${Utils.formatPrice(revenue)}</div>
            <div class="stat-label">Total Revenue</div>
            <div class="stat-change up">+12% this month</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon amber">&#128230;</div>
          <div class="stat-info">
            <div class="stat-value">${orders.length}</div>
            <div class="stat-label">Total Orders</div>
            <div class="stat-change up">+5 new</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon blue">&#127793;</div>
          <div class="stat-info">
            <div class="stat-value">${activeProducts.length}</div>
            <div class="stat-label">Active Products</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon red">&#127775;</div>
          <div class="stat-info">
            <div class="stat-value">${reviews.length > 0 ? (reviews.reduce((s,r)=>s+r.rating,0)/reviews.length).toFixed(1) : '0'}</div>
            <div class="stat-label">Average Rating</div>
          </div>
        </div>
      </div>

      <!-- Revenue Chart -->
      <div class="grid grid-2" style="gap:24px;margin-bottom:32px">
        <div class="chart-card">
          <h3>Monthly Revenue</h3>
          <div class="chart-placeholder">
            ${[40,55,70,45,80,65,90,75,85,60,95,70].map((h,i) => `<div class="chart-bar green" style="height:${h}%"></div>`).join('')}
          </div>
          <div style="display:flex;justify-content:space-between;font-size:0.7rem;color:var(--text-tertiary);margin-top:8px;padding:0 4px">
            ${['Jul','Aug','Sep','Oct','Nov','Dec','Jan','Feb','Mar','Apr','May','Jun'].map(m => `<span>${m}</span>`).join('')}
          </div>
        </div>
        <div class="chart-card">
          <h3>Orders by Status</h3>
          <div style="display:flex;flex-direction:column;gap:16px;padding:16px 0">
            ${[
              { label: 'Delivered', count: orders.filter(o=>o.status==='delivered').length, color: 'var(--success-500)', pct: orders.length ? Math.round(orders.filter(o=>o.status==='delivered').length/orders.length*100) : 0 },
              { label: 'Pending', count: orders.filter(o=>o.status==='pending').length, color: 'var(--warning-500)', pct: orders.length ? Math.round(orders.filter(o=>o.status==='pending').length/orders.length*100) : 0 },
              { label: 'Shipped', count: orders.filter(o=>o.status==='shipped').length, color: 'var(--accent-500)', pct: orders.length ? Math.round(orders.filter(o=>o.status==='shipped').length/orders.length*100) : 0 },
              { label: 'Cancelled', count: orders.filter(o=>o.status==='cancelled').length, color: 'var(--error-500)', pct: orders.length ? Math.round(orders.filter(o=>o.status==='cancelled').length/orders.length*100) : 0 },
            ].map(s => `
              <div>
                <div style="display:flex;justify-content:space-between;font-size:0.85rem;margin-bottom:4px">
                  <span>${s.label}</span><span>${s.count} (${s.pct}%)</span>
                </div>
                <div class="progress-bar"><div class="progress-fill" style="width:${s.pct}%;background:${s.color}"></div></div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- Pending Orders -->
      ${pendingOrders.length > 0 ? `
        <div class="card" style="margin-bottom:32px">
          <div style="padding:20px;border-bottom:1px solid var(--border-color);display:flex;align-items:center;justify-content:space-between">
            <h3>Pending Orders (${pendingOrders.length})</h3>
            <a href="#/farmer/orders" class="btn btn-ghost btn-sm">View All</a>
          </div>
          <div class="table-wrapper" style="border:none">
            <table>
              <thead><tr><th>Order</th><th>Product</th><th>Qty</th><th>Total</th><th>Date</th><th>Actions</th></tr></thead>
              <tbody>
                ${pendingOrders.slice(0,5).map(o => `
                  <tr>
                    <td><strong>#${o.id}</strong></td>
                    <td>${o.product_name}</td>
                    <td>${o.quantity}</td>
                    <td>${Utils.formatPrice(o.total)}</td>
                    <td>${Utils.formatDate(o.created_at)}</td>
                    <td>
                      <div class="action-btns">
                        <button class="btn btn-success btn-sm" onclick="updateOrderStatus('${o.id}','accepted')">Accept</button>
                        <button class="btn btn-danger btn-sm" onclick="updateOrderStatus('${o.id}','cancelled')">Reject</button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : ''}

      <!-- Recent Products -->
      <div class="card">
        <div style="padding:20px;border-bottom:1px solid var(--border-color);display:flex;align-items:center;justify-content:space-between">
          <h3>My Products</h3>
          <a href="#/farmer/add-product" class="btn btn-primary btn-sm">Add Product</a>
        </div>
        <div style="padding:20px">
          ${products.length > 0 ? `
            <div class="product-grid" style="grid-template-columns:repeat(auto-fill,minmax(220px,1fr))">
              ${products.slice(0,4).map(p => Marketplace.renderProductCard(p)).join('')}
            </div>
          ` : `
            <div class="empty-state">
              <h3>No products yet</h3>
              <p>Start adding products to sell on the marketplace</p>
              <a href="#/farmer/add-product" class="btn btn-primary">Add First Product</a>
            </div>
          `}
        </div>
      </div>
    `);
  },

  renderProducts() {
    if (!Auth.requireAuth(['farmer', 'admin'])) return;
    const products = LocalDB.getAll('products').filter(p => p.farmer_id === Auth.currentUser.id);

    this.layout('/farmer/products', `
      <div class="dash-header" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px">
        <div><h1>My Products</h1><p>${products.length} products listed</p></div>
        <a href="#/farmer/add-product" class="btn btn-primary">Add New Product</a>
      </div>
      ${products.length > 0 ? `
        <div class="table-wrapper">
          <table>
            <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              ${products.map(p => `
                <tr>
                  <td><strong>${p.name}</strong></td>
                  <td>${Utils.categories().find(c=>c.id===p.category)?.name||p.category}</td>
                  <td>${Utils.formatPrice(p.price)}/${p.unit.replace('per ','')}</td>
                  <td><span class="badge ${p.quantity>50?'badge-success':p.quantity>10?'badge-warning':'badge-danger'}">${p.quantity}</span></td>
                  <td><span class="badge ${p.status==='approved'?'badge-success':p.status==='pending'?'badge-warning':'badge-danger'}">${p.status}</span></td>
                  <td>
                    <div class="action-btns">
                      <a href="#/product/${p.id}" class="action-btn" title="View">&#128065;</a>
                      <a href="#/farmer/edit-product/${p.id}" class="action-btn" title="Edit">&#9998;</a>
                      <button class="action-btn danger" onclick="deleteProduct('${p.id}')" title="Delete">&#128465;</button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      ` : `
        <div class="empty-state">
          <h3>No products yet</h3>
          <p>Start by adding your first product</p>
          <a href="#/farmer/add-product" class="btn btn-primary">Add Product</a>
        </div>
      `}
    `);
  },

  renderAddProduct() {
    if (!Auth.requireAuth(['farmer', 'admin'])) return;

    this.layout('/farmer/add-product', `
      <div class="dash-header"><h1>Add New Product</h1><p>List a new product on the marketplace</p></div>
      <div class="card" style="padding:32px;max-width:700px">
        <form onsubmit="event.preventDefault();handleAddProduct()">
          <div class="form-row">
            <div class="form-group">
              <label>Product Name *</label>
              <input type="text" id="addProdName" placeholder="e.g. Organic Tomatoes" required>
            </div>
            <div class="form-group">
              <label>Category *</label>
              <select id="addProdCategory" required>
                <option value="">Select category</option>
                ${Utils.categories().map(c => `<option value="${c.id}">${c.icon} ${c.name}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-group">
            <label>Description *</label>
            <textarea id="addProdDesc" rows="4" placeholder="Describe your product in detail..." required style="resize:vertical"></textarea>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Price (Rs) *</label>
              <input type="number" id="addProdPrice" placeholder="e.g. 120" required min="1">
            </div>
            <div class="form-group">
              <label>Unit *</label>
              <select id="addProdUnit" required>
                <option value="per kg">Per Kg</option>
                <option value="per litre">Per Litre</option>
                <option value="per dozen">Per Dozen</option>
                <option value="per piece">Per Piece</option>
                <option value="per bag">Per Bag</option>
                <option value="per crate">Per Crate</option>
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Quantity Available *</label>
              <input type="number" id="addProdQty" placeholder="e.g. 500" required min="1">
            </div>
            <div class="form-group">
              <label>Minimum Order Quantity *</label>
              <input type="number" id="addProdMinOrder" placeholder="e.g. 10" required min="1">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Harvest Date</label>
              <input type="date" id="addProdHarvest" value="${new Date().toISOString().split('T')[0]}">
            </div>
            <div class="form-group">
              <label>Delivery Options</label>
              <div style="display:flex;flex-direction:column;gap:6px">
                ${Utils.deliveryOptions().map(d => `<label class="filter-option"><input type="checkbox" class="delivery-check" value="${d}" ${d==='Self Delivery'?'checked':''}> ${d}</label>`).join('')}
              </div>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Province</label>
              <select id="addProdProvince">
                <option value="">Select</option>
                ${Utils.provinces().map(p => `<option ${Auth.currentUser?.province===p?'selected':''}>${p}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label>City</label>
              <select id="addProdCity">
                <option value="">Select</option>
                ${Utils.cities().map(c => `<option ${Auth.currentUser?.city===c?'selected':''}>${c}</option>`).join('')}
              </select>
            </div>
          </div>
          <div style="display:flex;gap:12px;margin-bottom:16px">
            <label class="filter-option"><input type="checkbox" id="addProdOrganic"> Organic Product</label>
            <label class="filter-option"><input type="checkbox" id="addProdFresh" checked> Fresh Product</label>
          </div>
          <div class="form-group">
            <label>Product Images</label>
            <div style="border:2px dashed var(--border-color);border-radius:var(--radius-lg);padding:40px;text-align:center;color:var(--text-tertiary);cursor:pointer">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
              <p class="mt-8">Click to upload images or drag & drop</p>
              <p class="text-xs">PNG, JPG up to 5MB each</p>
            </div>
          </div>
          <div style="display:flex;gap:12px">
            <button type="submit" class="btn btn-primary btn-lg">Add Product</button>
            <a href="#/farmer/products" class="btn btn-ghost btn-lg">Cancel</a>
          </div>
        </form>
      </div>
    `);
  },

  renderEditProduct(id) {
    if (!Auth.requireAuth(['farmer', 'admin'])) return;
    const product = LocalDB.findItem('products', id);
    if (!product) { Pages.render404(); return; }

    this.layout('/farmer/edit-product', `
      <div class="dash-header"><h1>Edit Product</h1><p>Update product details</p></div>
      <div class="card" style="padding:32px;max-width:700px">
        <form onsubmit="event.preventDefault();handleEditProduct('${id}')">
          <div class="form-row">
            <div class="form-group">
              <label>Product Name *</label>
              <input type="text" id="editProdName" value="${product.name}" required>
            </div>
            <div class="form-group">
              <label>Category *</label>
              <select id="editProdCategory" required>
                ${Utils.categories().map(c => `<option value="${c.id}" ${product.category===c.id?'selected':''}>${c.icon} ${c.name}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-group">
            <label>Description *</label>
            <textarea id="editProdDesc" rows="4" required style="resize:vertical">${product.description}</textarea>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Price (Rs) *</label>
              <input type="number" id="editProdPrice" value="${product.price}" required min="1">
            </div>
            <div class="form-group">
              <label>Unit *</label>
              <select id="editProdUnit" required>
                ${['per kg','per litre','per dozen','per piece','per bag','per crate'].map(u => `<option value="${u}" ${product.unit===u?'selected':''}>${u.replace('per ','')}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Quantity Available *</label>
              <input type="number" id="editProdQty" value="${product.quantity}" required min="0">
            </div>
            <div class="form-group">
              <label>Minimum Order *</label>
              <input type="number" id="editProdMinOrder" value="${product.min_order}" required min="1">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group"><label>Harvest Date</label><input type="date" id="editProdHarvest" value="${product.harvest_date}"></div>
            <div class="form-group">
              <label>Province</label>
              <select id="editProdProvince">${Utils.provinces().map(p => `<option ${product.province===p?'selected':''}>${p}</option>`).join('')}</select>
            </div>
          </div>
          <div style="display:flex;gap:12px;margin-bottom:16px">
            <label class="filter-option"><input type="checkbox" id="editProdOrganic" ${product.is_organic?'checked':''}> Organic</label>
            <label class="filter-option"><input type="checkbox" id="editProdFresh" ${product.is_fresh?'checked':''}> Fresh</label>
          </div>
          <div style="display:flex;gap:12px">
            <button type="submit" class="btn btn-primary btn-lg">Save Changes</button>
            <a href="#/farmer/products" class="btn btn-ghost btn-lg">Cancel</a>
          </div>
        </form>
      </div>
    `);
  },

  renderInventory() {
    if (!Auth.requireAuth(['farmer', 'admin'])) return;
    const products = LocalDB.getAll('products').filter(p => p.farmer_id === Auth.currentUser.id);

    this.layout('/farmer/inventory', `
      <div class="dash-header"><h1>Inventory Management</h1><p>Track and manage your product stock levels</p></div>
      <div class="stats-grid" style="margin-bottom:24px">
        <div class="stat-card">
          <div class="stat-icon green">&#128230;</div>
          <div class="stat-info"><div class="stat-value">${products.length}</div><div class="stat-label">Total Products</div></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon amber">&#9888;</div>
          <div class="stat-info"><div class="stat-value">${products.filter(p=>p.quantity<=20).length}</div><div class="stat-label">Low Stock</div></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon red">&#128308;</div>
          <div class="stat-info"><div class="stat-value">${products.filter(p=>p.quantity===0).length}</div><div class="stat-label">Out of Stock</div></div>
        </div>
      </div>
      ${products.length > 0 ? `
        <div class="table-wrapper">
          <table>
            <thead><tr><th>Product</th><th>Current Stock</th><th>Min Order</th><th>Status</th><th>Quick Update</th></tr></thead>
            <tbody>
              ${products.map(p => `
                <tr>
                  <td><strong>${p.name}</strong><br><span class="text-xs" style="color:var(--text-tertiary)">${p.unit}</span></td>
                  <td><strong>${p.quantity}</strong></td>
                  <td>${p.min_order}</td>
                  <td><span class="badge ${p.quantity>50?'badge-success':p.quantity>10?'badge-warning':'badge-danger'}">${p.quantity>50?'In Stock':p.quantity>0?'Low Stock':'Out of Stock'}</span></td>
                  <td>
                    <div style="display:flex;gap:4px;align-items:center">
                      <input type="number" id="inv_${p.id}" value="${p.quantity}" style="width:80px;padding:6px 8px;font-size:0.85rem">
                      <button class="btn btn-primary btn-sm" onclick="updateInventory('${p.id}')">Update</button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      ` : '<div class="empty-state"><h3>No products</h3><p>Add products first</p></div>'}
    `);
  },

  renderOrders() {
    if (!Auth.requireAuth(['farmer', 'admin'])) return;
    const orders = LocalDB.getAll('orders').filter(o => o.farmer_id === Auth.currentUser.id).sort((a,b) => new Date(b.created_at)-new Date(a.created_at));

    this.layout('/farmer/orders', `
      <div class="dash-header"><h1>Orders</h1><p>Manage and track all your orders</p></div>
      <div class="tabs" style="margin-bottom:24px">
        <button class="tab active" onclick="filterOrders('all',this)">All (${orders.length})</button>
        <button class="tab" onclick="filterOrders('pending',this)">Pending (${orders.filter(o=>o.status==='pending').length})</button>
        <button class="tab" onclick="filterOrders('accepted',this)">Accepted (${orders.filter(o=>o.status==='accepted').length})</button>
        <button class="tab" onclick="filterOrders('shipped',this)">Shipped (${orders.filter(o=>o.status==='shipped').length})</button>
        <button class="tab" onclick="filterOrders('delivered',this)">Delivered (${orders.filter(o=>o.status==='delivered').length})</button>
      </div>
      ${orders.length > 0 ? `
        <div class="table-wrapper" id="ordersTable">
          <table>
            <thead><tr><th>Order ID</th><th>Product</th><th>Qty</th><th>Total</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
            <tbody>
              ${orders.map(o => `
                <tr data-status="${o.status}">
                  <td><strong>#${o.id}</strong></td>
                  <td>${o.product_name}</td>
                  <td>${o.quantity}</td>
                  <td>${Utils.formatPrice(o.total)}</td>
                  <td><span class="order-status ${o.status}">${Utils.statusLabel(o.status)}</span></td>
                  <td>${Utils.formatDate(o.created_at)}</td>
                  <td>
                    <div class="action-btns">
                      ${o.status === 'pending' ? `
                        <button class="btn btn-success btn-sm" onclick="updateOrderStatus('${o.id}','accepted')">Accept</button>
                        <button class="btn btn-danger btn-sm" onclick="updateOrderStatus('${o.id}','cancelled')">Reject</button>
                      ` : o.status === 'accepted' ? `
                        <button class="btn btn-primary btn-sm" onclick="updateOrderStatus('${o.id}','processing')">Process</button>
                      ` : o.status === 'processing' ? `
                        <button class="btn btn-primary btn-sm" onclick="updateOrderStatus('${o.id}','shipped')">Ship</button>
                      ` : o.status === 'shipped' ? `
                        <button class="btn btn-success btn-sm" onclick="updateOrderStatus('${o.id}','delivered')">Delivered</button>
                      ` : `
                        <span class="text-xs" style="color:var(--text-tertiary)">-</span>
                      `}
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      ` : '<div class="empty-state"><h3>No orders yet</h3><p>Orders will appear here when buyers place them</p></div>'}
    `);
  },

  renderSales() {
    if (!Auth.requireAuth(['farmer', 'admin'])) return;
    const orders = LocalDB.getAll('orders').filter(o => o.farmer_id === Auth.currentUser.id && o.status !== 'cancelled');
    const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
    const deliveredOrders = orders.filter(o => o.status === 'delivered');
    const topProducts = {};
    orders.forEach(o => { topProducts[o.product_name] = (topProducts[o.product_name] || 0) + o.total; });

    this.layout('/farmer/sales', `
      <div class="dash-header"><h1>Sales History</h1><p>Track your earnings and sales performance</p></div>
      <div class="stats-grid" style="margin-bottom:32px">
        <div class="stat-card"><div class="stat-icon green">&#128176;</div><div class="stat-info"><div class="stat-value">${Utils.formatPrice(totalRevenue)}</div><div class="stat-label">Total Revenue</div></div></div>
        <div class="stat-card"><div class="stat-icon amber">&#128230;</div><div class="stat-info"><div class="stat-value">${orders.length}</div><div class="stat-label">Total Sales</div></div></div>
        <div class="stat-card"><div class="stat-icon blue">&#9989;</div><div class="stat-info"><div class="stat-value">${deliveredOrders.length}</div><div class="stat-label">Delivered</div></div></div>
        <div class="stat-card"><div class="stat-icon red">&#128176;</div><div class="stat-info"><div class="stat-value">${Utils.formatPrice(deliveredOrders.reduce((s,o)=>s+o.total,0))}</div><div class="stat-label">Collected</div></div></div>
      </div>
      <div class="grid grid-2" style="gap:24px;margin-bottom:32px">
        <div class="chart-card">
          <h3>Sales Trend</h3>
          <div class="chart-placeholder">
            ${[30,45,60,35,75,55,80,70,85,50,90,65].map(h => `<div class="chart-bar green" style="height:${h}%"></div>`).join('')}
          </div>
        </div>
        <div class="chart-card">
          <h3>Top Products by Revenue</h3>
          <div style="display:flex;flex-direction:column;gap:12px;padding:8px 0">
            ${Object.entries(topProducts).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([name,rev],i) => `
              <div>
                <div style="display:flex;justify-content:space-between;font-size:0.85rem;margin-bottom:4px">
                  <span>${name}</span><span>${Utils.formatPrice(rev)}</span>
                </div>
                <div class="progress-bar"><div class="progress-fill" style="width:${Math.round(rev/Object.values(topProducts).reduce((a,b)=>Math.max(a,b),1)*100)}%"></div></div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
      <div class="card">
        <div style="padding:20px;border-bottom:1px solid var(--border-color)"><h3>All Sales</h3></div>
        <div class="table-wrapper" style="border:none">
          <table>
            <thead><tr><th>Date</th><th>Product</th><th>Qty</th><th>Amount</th><th>Status</th></tr></thead>
            <tbody>
              ${orders.map(o => `
                <tr><td>${Utils.formatDate(o.created_at)}</td><td>${o.product_name}</td><td>${o.quantity}</td><td>${Utils.formatPrice(o.total)}</td><td><span class="order-status ${o.status}">${Utils.statusLabel(o.status)}</span></td></tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `);
  },

  renderReviews() {
    if (!Auth.requireAuth(['farmer', 'admin'])) return;
    const reviews = LocalDB.getAll('reviews').filter(r => r.farmer_id === Auth.currentUser.id);
    const avgRating = reviews.length ? (reviews.reduce((s,r)=>s+r.rating,0)/reviews.length).toFixed(1) : 0;

    this.layout('/farmer/reviews', `
      <div class="dash-header"><h1>Reviews</h1><p>${reviews.length} reviews, average ${avgRating} stars</p></div>
      <div class="stats-grid" style="margin-bottom:24px">
        ${[5,4,3,2,1].map(star => {
          const count = reviews.filter(r=>Math.round(r.rating)===star).length;
          return `
            <div style="display:flex;align-items:center;gap:8px">
              <span>${star} &#9733;</span>
              <div class="progress-bar" style="width:120px"><div class="progress-fill" style="width:${reviews.length?Math.round(count/reviews.length*100):0}%"></div></div>
              <span class="text-sm" style="color:var(--text-tertiary)">${count}</span>
            </div>
          `;
        }).join('')}
      </div>
      ${reviews.length > 0 ? reviews.map(r => `
        <div class="review-card">
          <div class="review-header">
            <div class="review-avatar">${Utils.initials(r.buyer_name)}</div>
            <div><div class="review-author">${r.buyer_name} ${r.verified?'<span class="badge badge-success" style="font-size:0.6rem">Verified</span>':''}</div><div class="review-date">${Utils.formatDate(r.created_at)}</div></div>
            <div style="margin-left:auto">${Utils.starsHTML(r.rating)}</div>
          </div>
          <div class="review-body">${r.comment}</div>
        </div>
      `).join('') : '<div class="empty-state"><h3>No reviews yet</h3><p>Reviews from buyers will appear here</p></div>'}
    `);
  },

  renderMessages() {
    if (!Auth.requireAuth(['farmer', 'admin'])) return;
    this.layout('/farmer/messages', `
      <div class="dash-header"><h1>Messages</h1><p>Chat with your buyers</p></div>
      <div id="messagesContainer" style="height:500px"></div>
    `);
    Chat.renderPage('messagesContainer');
  },

  renderProfile() {
    if (!Auth.requireAuth(['farmer', 'admin'])) return;
    const user = Auth.currentUser;
    const fullUser = LocalDB.findItem('users', user.id) || user;

    this.layout('/farmer/profile', `
      <div class="dash-header"><h1>Farm Profile</h1><p>Manage your farm information</p></div>
      <div class="card" style="padding:32px;max-width:700px">
        <div style="display:flex;align-items:center;gap:20px;margin-bottom:32px;padding-bottom:24px;border-bottom:1px solid var(--border-color)">
          <div style="width:80px;height:80px;border-radius:var(--radius-full);background:linear-gradient(135deg,var(--primary-500),var(--primary-600));display:flex;align-items:center;justify-content:center;font-size:2rem;font-weight:700;color:white">${Utils.initials(user.name)}</div>
          <div>
            <h2 style="font-size:1.2rem">${fullUser.farm_name || user.name}</h2>
            <p class="text-sm" style="color:var(--text-secondary)">${fullUser.city || ''}, ${fullUser.province || ''}</p>
            <div style="display:flex;gap:8px;margin-top:8px">
              ${fullUser.verified ? '<span class="badge badge-success">Verified</span>' : '<span class="badge badge-warning">Pending Verification</span>'}
              <span class="badge badge-primary">&#9733; ${fullUser.rating || 'New'}</span>
            </div>
          </div>
        </div>
        <form onsubmit="event.preventDefault();updateFarmerProfile()">
          <div class="form-row">
            <div class="form-group"><label>Full Name</label><input type="text" id="profName" value="${fullUser.name||''}"></div>
            <div class="form-group"><label>Farm Name</label><input type="text" id="profFarmName" value="${fullUser.farm_name||''}"></div>
          </div>
          <div class="form-group"><label>Farm Description</label><textarea id="profFarmDesc" rows="3" style="resize:vertical">${fullUser.farm_description||''}</textarea></div>
          <div class="form-row">
            <div class="form-group"><label>Email</label><input type="email" value="${fullUser.email||''}" disabled></div>
            <div class="form-group"><label>Phone</label><input type="tel" id="profPhone" value="${fullUser.phone||''}"></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label>Province</label><select id="profProvince">${Utils.provinces().map(p => `<option ${fullUser.province===p?'selected':''}>${p}</option>`).join('')}</select></div>
            <div class="form-group"><label>City</label><select id="profCity">${Utils.cities().map(c => `<option ${fullUser.city===c?'selected':''}>${c}</option>`).join('')}</select></div>
          </div>
          <button type="submit" class="btn btn-primary btn-lg">Save Profile</button>
        </form>
      </div>
    `);
  },

  renderNotifications() {
    if (!Auth.requireAuth(['farmer', 'admin'])) return;
    Notifs.load();
    this.layout('/farmer/notifications', `
      <div class="dash-header" style="display:flex;align-items:center;justify-content:space-between">
        <div><h1>Notifications</h1><p>${Notifs.getUnread().length} unread</p></div>
        <button class="btn btn-ghost btn-sm" onclick="Notifs.markAllRead();FarmerDashboard.renderNotifications()">Mark all read</button>
      </div>
      ${Notifs.list.length > 0 ? Notifs.list.map(n => `
        <div class="review-card ${n.read?'':'style=border-left:3px solid var(--primary-500)'}" onclick="Notifs.markRead('${n.id}');FarmerDashboard.renderNotifications()">
          <div style="display:flex;align-items:center;gap:12px">
            <div class="notif-icon ${n.type}">${n.type==='order'?'&#128230;':n.type==='message'?'&#128172;':'&#9888;'}</div>
            <div style="flex:1">
              <strong style="font-size:0.9rem">${n.title}</strong>
              <p class="text-sm" style="color:var(--text-secondary)">${n.message}</p>
              <span class="text-xs" style="color:var(--text-tertiary)">${Utils.timeAgo(n.created_at)}</span>
            </div>
          </div>
        </div>
      `).join('') : '<div class="empty-state"><h3>No notifications</h3></div>'}
    `);
  },

  // Logistics & Delivery Module
  renderLogistics() {
    if (!Auth.requireAuth(['farmer', 'admin'])) return;
    const orders = LocalDB.getAll('orders').filter(o => o.farmer_id === Auth.currentUser.id);
    const activeDeliveries = orders.filter(o => ['shipped','processing'].includes(o.status));
    const pendingPickup = orders.filter(o => o.status === 'accepted');
    const transportRequests = LocalDB.get('transportRequests', [
      { id: 't1', farmer_id: Auth.currentUser.id, product_name: 'Chaunsa Mango', quantity: 200, pickup_city: 'Multan', delivery_city: 'Lahore', status: 'pending', created_at: '2026-06-10T10:00:00Z' },
      { id: 't2', farmer_id: Auth.currentUser.id, product_name: 'Organic Tomatoes', quantity: 100, pickup_city: 'Lahore', delivery_city: 'Islamabad', status: 'accepted', transport_provider: 'Pakistan Cargo Express', created_at: '2026-06-08T08:00:00Z' },
    ]);

    this.layout('/farmer/logistics', `
      <div class="dash-header"><h1>Logistics & Delivery</h1><p>Manage deliveries and transportation</p></div>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="farm-stat-icon" style="background:var(--primary-100);color:var(--primary-600)">&#128666;</div>
          <div class="stat-info"><div class="stat-value">${activeDeliveries.length}</div><div class="stat-label">Active Deliveries</div></div>
        </div>
        <div class="stat-card">
          <div class="farm-stat-icon" style="background:var(--accent-100);color:var(--accent-600)">&#128230;</div>
          <div class="stat-info"><div class="stat-value">${pendingPickup.length}</div><div class="stat-label">Pending Pickup</div></div>
        </div>
        <div class="stat-card">
          <div class="farm-stat-icon" style="background:var(--secondary-100);color:var(--secondary-600)">&#128652;</div>
          <div class="stat-info"><div class="stat-value">${transportRequests.length}</div><div class="stat-label">Transport Requests</div></div>
        </div>
        <div class="stat-card">
          <div class="farm-stat-icon" style="background:var(--success-100);color:var(--success-600)">&#9989;</div>
          <div class="stat-info"><div class="stat-value">${orders.filter(o=>o.status==='delivered').length}</div><div class="stat-label">Completed</div></div>
        </div>
      </div>

      <!-- Active Deliveries -->
      <div class="card" style="margin-bottom:24px">
        <div style="padding:20px;border-bottom:1px solid var(--border-color);display:flex;align-items:center;justify-content:space-between">
          <h3>Active Deliveries</h3>
        </div>
        <div style="padding:20px">
          ${activeDeliveries.length > 0 ? activeDeliveries.map(o => `
            <div class="delivery-card">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">
                <div>
                  <strong>${o.product_name}</strong> &bull; ${o.quantity} units
                  <div class="text-sm" style="color:var(--text-tertiary)">Order #${o.id} &bull; ${Utils.formatDate(o.created_at)}</div>
                </div>
                <span class="order-status ${o.status}">${Utils.statusLabel(o.status)}</span>
              </div>
              <div class="tracking-timeline" style="padding-left:24px">
                <div class="tracking-step">
                  <div class="tracking-dot ${o.status==='shipped'?'current':'completed'}">&#10003;</div>
                  <h4>Order Confirmed</h4>
                </div>
                <div class="tracking-step">
                  <div class="tracking-dot ${o.status==='shipped'?'current':''}">2</div>
                  <h4>In Transit</h4>
                  <p>${o.status==='shipped'?'Package is on the way':'Waiting for pickup'}</p>
                </div>
                <div class="tracking-step">
                  <div class="tracking-dot">3</div>
                  <h4>Delivered</h4>
                  <p>Est. 2-3 business days</p>
                </div>
              </div>
              <div style="margin-top:12px;padding:12px;background:var(--bg-secondary);border-radius:var(--radius-md)">
                <div class="text-sm"><strong>Delivery Address:</strong> ${o.delivery_address}</div>
              </div>
              ${o.status === 'shipped' ? `<button class="btn btn-success btn-sm" style="margin-top:12px" onclick="updateOrderStatus('${o.id}','delivered')">Mark Delivered</button>` : ''}
            </div>
          `).join('') : '<div class="empty-state" style="padding:24px"><p>No active deliveries</p></div>'}
        </div>
      </div>

      <!-- Transport Requests -->
      <div class="card">
        <div style="padding:20px;border-bottom:1px solid var(--border-color);display:flex;align-items:center;justify-content:space-between">
          <h3>Transport Requests</h3>
          <button class="btn btn-primary btn-sm" onclick="showTransportRequestModal()">Request Transport</button>
        </div>
        <div style="padding:20px">
          ${transportRequests.length > 0 ? transportRequests.map(t => `
            <div class="transport-request-card ${t.status==='pending'?'urgent':''}">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
                <strong>${t.product_name}</strong>
                <span class="badge ${t.status==='pending'?'badge-warning':t.status==='accepted'?'badge-success':'badge-primary'}">${t.status}</span>
              </div>
              <div class="text-sm" style="color:var(--text-secondary)">
                ${t.quantity} units &bull; ${t.pickup_city} &#8594; ${t.delivery_city}
              </div>
              ${t.transport_provider ? `<div class="text-sm" style="color:var(--primary-600);margin-top:4px">Provider: ${t.transport_provider}</div>` : ''}
              <div class="text-xs" style="color:var(--text-tertiary);margin-top:4px">${Utils.timeAgo(t.created_at)}</div>
            </div>
          `).join('') : '<div class="empty-state" style="padding:24px"><p>No transport requests</p></div>'}
        </div>
      </div>
    `);
  }
};

/* ============================================
   FARMER ACTION HANDLERS
   ============================================ */
function handleAddProduct() {
  const delivery = [];
  document.querySelectorAll('.delivery-check:checked').forEach(c => delivery.push(c.value));

  const product = {
    farmer_id: Auth.currentUser.id,
    name: document.getElementById('addProdName').value,
    category: document.getElementById('addProdCategory').value,
    description: document.getElementById('addProdDesc').value,
    price: Number(document.getElementById('addProdPrice').value),
    unit: document.getElementById('addProdUnit').value,
    quantity: Number(document.getElementById('addProdQty').value),
    min_order: Number(document.getElementById('addProdMinOrder').value),
    harvest_date: document.getElementById('addProdHarvest').value,
    delivery: delivery.length ? delivery : ['Self Delivery'],
    province: document.getElementById('addProdProvince').value,
    city: document.getElementById('addProdCity').value,
    is_organic: document.getElementById('addProdOrganic').checked,
    is_fresh: document.getElementById('addProdFresh').checked,
    status: 'pending',
    images: [],
    rating: 0,
    review_count: 0,
  };

  LocalDB.addItem('products', product);
  Toast.show('Product added! Pending admin approval.', 'success');
  Router.navigate('/farmer/products');
}

function handleEditProduct(id) {
  const updates = {
    name: document.getElementById('editProdName').value,
    category: document.getElementById('editProdCategory').value,
    description: document.getElementById('editProdDesc').value,
    price: Number(document.getElementById('editProdPrice').value),
    unit: document.getElementById('editProdUnit').value,
    quantity: Number(document.getElementById('editProdQty').value),
    min_order: Number(document.getElementById('editProdMinOrder').value),
    harvest_date: document.getElementById('editProdHarvest').value,
    province: document.getElementById('editProdProvince').value,
    is_organic: document.getElementById('editProdOrganic').checked,
    is_fresh: document.getElementById('editProdFresh').checked,
    status: 'pending',
  };

  LocalDB.updateItem('products', id, updates);
  Toast.show('Product updated!', 'success');
  Router.navigate('/farmer/products');
}

function deleteProduct(id) {
  if (!confirm('Are you sure you want to delete this product?')) return;
  LocalDB.deleteItem('products', id);
  Toast.show('Product deleted', 'info');
  FarmerDashboard.renderProducts();
}

function updateInventory(id) {
  const qty = Number(document.getElementById('inv_' + id)?.value);
  if (isNaN(qty)) return;
  LocalDB.updateItem('products', id, { quantity: qty });
  Toast.show('Inventory updated', 'success');
}

function updateOrderStatus(id, status) {
  LocalDB.updateItem('orders', id, { status, updated_at: new Date().toISOString() });
  Toast.show(`Order ${Utils.statusLabel(status).toLowerCase()}`, 'success');
  // Re-render current page
  const path = Router.currentRoute;
  if (path.includes('/orders')) FarmerDashboard.renderOrders();
  else if (path.includes('/dashboard')) FarmerDashboard.render();
  else if (path.includes('/buyer')) BuyerDashboard.renderOrders();
}

function updateFarmerProfile() {
  const user = Auth.currentUser;
  LocalDB.updateItem('users', user.id, {
    name: document.getElementById('profName').value,
    farm_name: document.getElementById('profFarmName').value,
    farm_description: document.getElementById('profFarmDesc').value,
    phone: document.getElementById('profPhone').value,
    province: document.getElementById('profProvince').value,
    city: document.getElementById('profCity').value,
  });
  // Update session
  const updated = LocalDB.findItem('users', user.id);
  Auth.currentUser = updated;
  LocalDB.set('currentUser', updated);
  Auth.updateUI();
  Toast.show('Profile updated!', 'success');
}

function filterOrders(status, btn) {
  btn.closest('.tabs').querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('#ordersTable tbody tr').forEach(tr => {
    tr.style.display = status === 'all' || tr.dataset.status === status ? '' : 'none';
  });
}

function showTransportRequestModal() {
  const user = Auth.currentUser;
  const products = LocalDB.getAll('products').filter(p => p.farmer_id === user.id);
  openModal(`
    <div class="modal-header">
      <h2>Request Transportation</h2>
      <button class="modal-close" onclick="closeModal()">&times;</button>
    </div>
    <div class="modal-body">
      <div class="form-group">
        <label>Product</label>
        <select id="trProduct">
          ${products.map(p => `<option value="${p.name}">${p.name} (${p.quantity} ${p.unit})</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label>Quantity to Ship</label>
        <input type="number" id="trQty" placeholder="e.g. 100" required min="1">
      </div>
      <div class="form-row">
        <div class="form-group"><label>Pickup City</label><select id="trPickup">${Utils.cities().map(c => `<option ${user.city===c?'selected':''}>${c}</option>`).join('')}</select></div>
        <div class="form-group"><label>Delivery City</label><select id="trDelivery">${Utils.cities().map(c => `<option>${c}</option>`).join('')}</select></div>
      </div>
      <div class="form-group">
        <label>Preferred Date</label>
        <input type="date" id="trDate" value="${new Date().toISOString().split('T')[0]}">
      </div>
      <div class="form-group">
        <label>Notes (Optional)</label>
        <input type="text" id="trNotes" placeholder="Any special requirements">
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="submitTransportRequest()">Submit Request</button>
    </div>
  `);
}

function submitTransportRequest() {
  const request = {
    farmer_id: Auth.currentUser.id,
    product_name: document.getElementById('trProduct').value,
    quantity: Number(document.getElementById('trQty').value),
    pickup_city: document.getElementById('trPickup').value,
    delivery_city: document.getElementById('trDelivery').value,
    status: 'pending',
  };
  const requests = LocalDB.get('transportRequests', []);
  requests.push(request);
  LocalDB.set('transportRequests', requests);
  closeModal();
  Toast.show('Transport request submitted!', 'success');
  FarmerDashboard.renderLogistics();
}

window.FarmerDashboard = FarmerDashboard;
