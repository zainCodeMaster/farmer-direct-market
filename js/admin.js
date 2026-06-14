/* ============================================
   ADMIN DASHBOARD MODULE - PFDM
   ============================================ */

const AdminDashboard = {
  getSidebar(active) {
    const links = [
      { path: '/admin/dashboard', icon: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>', label: 'Overview' },
      { path: '/admin/users', icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', label: 'Users' },
      { path: '/admin/products', icon: '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/>', label: 'Products', badge: this.getPendingProductCount() },
      { path: '/admin/orders', icon: '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>', label: 'Orders' },
      { path: '/admin/reports', icon: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>', label: 'Reports' },
      { path: '/admin/complaints', icon: '<circle cx="12" cy="12" r="10"/><path d="M8 15h8"/><path d="M9 9h.01"/><path d="M15 9h.01"/>', label: 'Complaints', badge: this.getOpenComplaintCount() },
      { path: '/admin/categories', icon: '<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>', label: 'Categories' },
      { path: '/admin/settings', icon: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>', label: 'Settings' },
    ];

    return `
      <div class="sidebar">
        <div class="sidebar-section">
          <h4>Admin Panel</h4>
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

  getPendingProductCount() {
    return LocalDB.getAll('products').filter(p => p.status === 'pending').length;
  },

  getOpenComplaintCount() {
    return LocalDB.get('complaints', []).filter(c => c.status === 'open').length;
  },

  layout(active, content) {
    if (!Auth.requireAuth(['admin'])) return;
    Pages.setPage(`
      <div class="dashboard-layout">
        ${this.getSidebar(active)}
        <div class="dashboard-content">
          <div class="mobile-dash-nav">
            ${['dashboard','users','products','orders','reports','complaints','categories','settings'].map(p => `
              <button class="${active === '/admin/'+p ? 'active' : ''}" onclick="Router.navigate('/admin/${p}')">${p.replace(/\b\w/g,c=>c.toUpperCase())}</button>
            `).join('')}
          </div>
          ${content}
        </div>
      </div>
    `);
  },

  render() {
    if (!Auth.requireAuth(['admin'])) return;
    const users = LocalDB.getAll('users');
    const products = LocalDB.getAll('products');
    const orders = LocalDB.getAll('orders');
    const revenue = orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0);
    const farmers = users.filter(u => u.role === 'farmer');
    const buyers = users.filter(u => u.role === 'buyer');
    const pendingProducts = products.filter(p => p.status === 'pending');

    this.layout('/admin/dashboard', `
      <div class="dash-header">
        <h1>Admin Dashboard</h1>
        <p>Platform overview and management</p>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon green">&#128176;</div>
          <div class="stat-info">
            <div class="stat-value">${Utils.formatPrice(revenue)}</div>
            <div class="stat-label">Total Revenue</div>
            <div class="stat-change up">+18%</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon amber">&#128101;</div>
          <div class="stat-info">
            <div class="stat-value">${users.length}</div>
            <div class="stat-label">Total Users</div>
            <div class="stat-change up">+3 new</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon blue">&#127793;</div>
          <div class="stat-info">
            <div class="stat-value">${products.length}</div>
            <div class="stat-label">Total Products</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon red">&#128230;</div>
          <div class="stat-info">
            <div class="stat-value">${orders.length}</div>
            <div class="stat-label">Total Orders</div>
          </div>
        </div>
      </div>

      <div class="grid grid-2" style="gap:24px;margin-bottom:32px">
        <!-- Revenue Chart -->
        <div class="chart-card">
          <h3>Platform Revenue</h3>
          <div class="chart-placeholder">
            ${[25,40,55,35,70,50,85,65,75,60,90,80].map(h => `<div class="chart-bar green" style="height:${h}%"></div>`).join('')}
          </div>
          <div style="display:flex;justify-content:space-between;font-size:0.7rem;color:var(--text-tertiary);margin-top:8px;padding:0 4px">
            ${['Jul','Aug','Sep','Oct','Nov','Dec','Jan','Feb','Mar','Apr','May','Jun'].map(m => `<span>${m}</span>`).join('')}
          </div>
        </div>

        <!-- User Distribution -->
        <div class="chart-card">
          <h3>User Distribution</h3>
          <div style="display:flex;align-items:center;gap:40px;padding:24px">
            <div class="donut-chart" style="background:conic-gradient(var(--primary-500) 0% ${Math.round(farmers.length/users.length*100)}%, var(--secondary-500) ${Math.round(farmers.length/users.length*100)}% ${Math.round((farmers.length+buyers.length)/users.length*100)}%, var(--accent-500) ${Math.round((farmers.length+buyers.length)/users.length*100)}% 100%)">
              <div class="donut-center"><div class="num">${users.length}</div><div class="label">Users</div></div>
            </div>
            <div style="display:flex;flex-direction:column;gap:12px">
              <div style="display:flex;align-items:center;gap:8px"><div style="width:12px;height:12px;border-radius:2px;background:var(--primary-500)"></div><span class="text-sm">Farmers (${farmers.length})</span></div>
              <div style="display:flex;align-items:center;gap:8px"><div style="width:12px;height:12px;border-radius:2px;background:var(--secondary-500)"></div><span class="text-sm">Buyers (${buyers.length})</span></div>
              <div style="display:flex;align-items:center;gap:8px"><div style="width:12px;height:12px;border-radius:2px;background:var(--accent-500)"></div><span class="text-sm">Admins (${users.length-farmers.length-buyers.length})</span></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Pending Products -->
      ${pendingProducts.length > 0 ? `
        <div class="card" style="margin-bottom:32px">
          <div style="padding:20px;border-bottom:1px solid var(--border-color);display:flex;align-items:center;justify-content:space-between">
            <h3>Products Pending Approval (${pendingProducts.length})</h3>
          </div>
          <div class="table-wrapper" style="border:none">
            <table>
              <thead><tr><th>Product</th><th>Farmer</th><th>Category</th><th>Price</th><th>Actions</th></tr></thead>
              <tbody>
                ${pendingProducts.map(p => {
                  const farmer = LocalDB.findItem('users', p.farmer_id);
                  return `
                    <tr>
                      <td><strong>${p.name}</strong></td>
                      <td>${farmer?.name || 'Unknown'}</td>
                      <td>${p.category}</td>
                      <td>${Utils.formatPrice(p.price)}</td>
                      <td>
                        <div class="action-btns">
                          <button class="btn btn-success btn-sm" onclick="approveProduct('${p.id}')">Approve</button>
                          <button class="btn btn-danger btn-sm" onclick="rejectProduct('${p.id}')">Reject</button>
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : ''}

      <!-- Recent Activity -->
      <div class="grid grid-2" style="gap:24px">
        <div class="card">
          <div style="padding:20px;border-bottom:1px solid var(--border-color)"><h3>Recent Orders</h3></div>
          <div style="padding:0">
            ${orders.slice(0,5).map(o => `
              <div style="display:flex;align-items:center;gap:12px;padding:12px 20px;border-bottom:1px solid var(--border-color)">
                <span class="order-status ${o.status}" style="font-size:0.7rem">${Utils.statusLabel(o.status)}</span>
                <div style="flex:1;min-width:0"><strong class="text-sm">${o.product_name}</strong><br><span class="text-xs" style="color:var(--text-tertiary)">#${o.id}</span></div>
                <span class="text-sm font-bold">${Utils.formatPrice(o.total)}</span>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="card">
          <div style="padding:20px;border-bottom:1px solid var(--border-color)"><h3>Top Farmers</h3></div>
          <div style="padding:0">
            ${farmers.sort((a,b) => (b.total_sales||0)-(a.total_sales||0)).slice(0,5).map(f => `
              <div style="display:flex;align-items:center;gap:12px;padding:12px 20px;border-bottom:1px solid var(--border-color)">
                <div style="width:36px;height:36px;border-radius:var(--radius-full);background:var(--primary-100);display:flex;align-items:center;justify-content:center;font-weight:600;color:var(--primary-600)">${Utils.initials(f.name)}</div>
                <div style="flex:1;min-width:0"><strong class="text-sm">${f.name}</strong><br><span class="text-xs" style="color:var(--text-tertiary)">${f.farm_name || ''}</span></div>
                <div style="text-align:right"><span class="text-sm font-bold">${Utils.formatPrice(f.total_sales||0)}</span><br><span class="text-xs" style="color:var(--text-tertiary)">${f.rating || 0} &#9733;</span></div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `);
  },

  renderUsers() {
    if (!Auth.requireAuth(['admin'])) return;
    const users = LocalDB.getAll('users');

    this.layout('/admin/users', `
      <div class="dash-header" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px">
        <div><h1>User Management</h1><p>${users.length} registered users</p></div>
        <div class="flex gap-8">
          <input type="text" placeholder="Search users..." style="width:200px" onkeyup="filterAdminUsers(this.value)">
        </div>
      </div>
      <div class="tabs" style="margin-bottom:24px">
        <button class="tab active" onclick="filterAdminUserRole('all',this)">All (${users.length})</button>
        <button class="tab" onclick="filterAdminUserRole('farmer',this)">Farmers (${users.filter(u=>u.role==='farmer').length})</button>
        <button class="tab" onclick="filterAdminUserRole('buyer',this)">Buyers (${users.filter(u=>u.role==='buyer').length})</button>
        <button class="tab" onclick="filterAdminUserRole('admin',this)">Admins (${users.filter(u=>u.role==='admin').length})</button>
      </div>
      <div class="table-wrapper" id="adminUsersTable">
        <table>
          <thead><tr><th>User</th><th>Email</th><th>Role</th><th>Province</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${users.map(u => `
              <tr data-role="${u.role}" data-search="${(u.name+u.email).toLowerCase()}">
                <td>
                  <div style="display:flex;align-items:center;gap:10px">
                    <div style="width:36px;height:36px;border-radius:var(--radius-full);background:${u.role==='farmer'?'var(--primary-100)':'var(--secondary-100)'};display:flex;align-items:center;justify-content:center;font-weight:600;font-size:0.8rem;color:${u.role==='farmer'?'var(--primary-600)':'var(--secondary-600)'}">${Utils.initials(u.name)}</div>
                    <div><strong style="font-size:0.85rem">${u.name}</strong><br><span class="text-xs" style="color:var(--text-tertiary)">${u.farm_name || u.company || ''}</span></div>
                  </div>
                </td>
                <td class="text-sm">${u.email}</td>
                <td><span class="badge badge-${u.role==='farmer'?'primary':u.role==='admin'?'accent':'secondary'}">${u.role}</span></td>
                <td class="text-sm">${u.province || '-'}</td>
                <td><span class="badge ${u.verified?'badge-success':'badge-warning'}">${u.verified?'Verified':'Pending'}</span></td>
                <td>
                  <div class="action-btns">
                    ${!u.verified ? `<button class="btn btn-success btn-sm" onclick="verifyUser('${u.id}')">Verify</button>` : ''}
                    <button class="btn btn-ghost btn-sm" onclick="toggleUserSuspend('${u.id}')">${u.suspended?'Activate':'Suspend'}</button>
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `);
  },

  renderProducts() {
    if (!Auth.requireAuth(['admin'])) return;
    const products = LocalDB.getAll('products');

    this.layout('/admin/products', `
      <div class="dash-header"><h1>Product Moderation</h1><p>${products.length} products listed</p></div>
      <div class="tabs" style="margin-bottom:24px">
        <button class="tab active" onclick="filterAdminProducts('all',this)">All (${products.length})</button>
        <button class="tab" onclick="filterAdminProducts('pending',this)">Pending (${products.filter(p=>p.status==='pending').length})</button>
        <button class="tab" onclick="filterAdminProducts('approved',this)">Approved (${products.filter(p=>p.status==='approved').length})</button>
        <button class="tab" onclick="filterAdminProducts('rejected',this)">Rejected</button>
      </div>
      <div class="table-wrapper" id="adminProductsTable">
        <table>
          <thead><tr><th>Product</th><th>Farmer</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${products.map(p => {
              const farmer = LocalDB.findItem('users', p.farmer_id);
              return `
                <tr data-status="${p.status}">
                  <td><strong>${p.name}</strong></td>
                  <td>${farmer?.name || 'Unknown'}</td>
                  <td>${p.category}</td>
                  <td>${Utils.formatPrice(p.price)}</td>
                  <td>${p.quantity}</td>
                  <td><span class="badge badge-${p.status==='approved'?'success':p.status==='pending'?'warning':'danger'}">${p.status}</span></td>
                  <td>
                    <div class="action-btns">
                      <a href="#/product/${p.id}" class="action-btn" title="View">&#128065;</a>
                      ${p.status !== 'approved' ? `<button class="action-btn" onclick="approveProduct('${p.id}')" title="Approve">&#10003;</button>` : ''}
                      ${p.status !== 'rejected' ? `<button class="action-btn danger" onclick="rejectProduct('${p.id}')" title="Reject">&#10007;</button>` : ''}
                    </div>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `);
  },

  renderOrders() {
    if (!Auth.requireAuth(['admin'])) return;
    const orders = LocalDB.getAll('orders').sort((a,b) => new Date(b.created_at)-new Date(a.created_at));

    this.layout('/admin/orders', `
      <div class="dash-header"><h1>Order Management</h1><p>${orders.length} total orders</p></div>
      <div class="table-wrapper">
        <table>
          <thead><tr><th>Order</th><th>Product</th><th>Buyer</th><th>Farmer</th><th>Qty</th><th>Total</th><th>Status</th><th>Date</th></tr></thead>
          <tbody>
            ${orders.map(o => {
              const buyer = LocalDB.findItem('users', o.buyer_id);
              const farmer = LocalDB.findItem('users', o.farmer_id);
              return `
                <tr>
                  <td><strong>#${o.id}</strong></td>
                  <td>${o.product_name}</td>
                  <td>${buyer?.name || 'Unknown'}</td>
                  <td>${farmer?.name || 'Unknown'}</td>
                  <td>${o.quantity}</td>
                  <td>${Utils.formatPrice(o.total)}</td>
                  <td><span class="order-status ${o.status}">${Utils.statusLabel(o.status)}</span></td>
                  <td>${Utils.formatDate(o.created_at)}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `);
  },

  renderReports() {
    if (!Auth.requireAuth(['admin'])) return;
    const users = LocalDB.getAll('users');
    const products = LocalDB.getAll('products');
    const orders = LocalDB.getAll('orders');
    const revenue = orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0);
    const farmers = users.filter(u => u.role === 'farmer');
    const buyers = users.filter(u => u.role === 'buyer');
    const topProducts = {};
    orders.forEach(o => { topProducts[o.product_name] = (topProducts[o.product_name] || 0) + o.total; });
    const topFarmers = {};
    orders.forEach(o => { topFarmers[o.farmer_id] = (topFarmers[o.farmer_id] || 0) + o.total; });

    this.layout('/admin/reports', `
      <div class="dash-header" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px">
        <div><h1>Reports & Analytics</h1><p>Platform performance insights</p></div>
        <button class="btn btn-outline btn-sm" onclick="Toast.show('Report exported!','success')">&#128196; Export Report</button>
      </div>

      <div class="stats-grid">
        <div class="stat-card"><div class="stat-icon green">&#128176;</div><div class="stat-info"><div class="stat-value">${Utils.formatPrice(revenue)}</div><div class="stat-label">Total Revenue</div></div></div>
        <div class="stat-card"><div class="stat-icon amber">&#128101;</div><div class="stat-info"><div class="stat-value">${users.length}</div><div class="stat-label">Total Users</div></div></div>
        <div class="stat-card"><div class="stat-icon blue">&#128230;</div><div class="stat-info"><div class="stat-value">${orders.length}</div><div class="stat-label">Total Orders</div></div></div>
        <div class="stat-card"><div class="stat-icon red">&#127793;</div><div class="stat-info"><div class="stat-value">${products.length}</div><div class="stat-label">Total Products</div></div></div>
      </div>

      <div class="grid grid-2" style="gap:24px;margin-bottom:32px">
        <div class="chart-card">
          <h3>Revenue by Month</h3>
          <div class="chart-placeholder">
            ${[25,35,50,30,65,45,80,60,70,55,85,75].map((h,i) => `<div class="chart-bar ${['green','amber','blue'][i%3]}" style="height:${h}%"></div>`).join('')}
          </div>
        </div>
        <div class="chart-card">
          <h3>Orders by Status</h3>
          <div style="display:flex;flex-direction:column;gap:16px;padding:16px 0">
            ${Utils.orderStatuses().map(s => {
              const count = orders.filter(o => o.status === s).length;
              const pct = orders.length ? Math.round(count/orders.length*100) : 0;
              const colors = { pending: 'var(--warning-500)', accepted: 'var(--secondary-500)', processing: 'var(--primary-500)', shipped: 'var(--accent-500)', delivered: 'var(--success-500)', cancelled: 'var(--error-500)' };
              return `
                <div>
                  <div style="display:flex;justify-content:space-between;font-size:0.85rem;margin-bottom:4px">
                    <span>${Utils.statusLabel(s)}</span><span>${count} (${pct}%)</span>
                  </div>
                  <div class="progress-bar"><div class="progress-fill" style="width:${pct}%;background:${colors[s]||'var(--primary-500)'}"></div></div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>

      <div class="grid grid-2" style="gap:24px;margin-bottom:32px">
        <div class="card">
          <div style="padding:20px;border-bottom:1px solid var(--border-color)"><h3>Top Products by Revenue</h3></div>
          <div style="padding:20px">
            ${Object.entries(topProducts).sort((a,b) => b[1]-a[1]).slice(0,8).map(([name, rev], i) => `
              <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;${i<7?'border-bottom:1px solid var(--border-color)':''}">
                <span class="text-sm"><strong>${i+1}.</strong> ${name}</span>
                <span class="text-sm font-bold" style="color:var(--primary-600)">${Utils.formatPrice(rev)}</span>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="card">
          <div style="padding:20px;border-bottom:1px solid var(--border-color)"><h3>Top Farmers by Revenue</h3></div>
          <div style="padding:20px">
            ${Object.entries(topFarmers).sort((a,b) => b[1]-a[1]).slice(0,8).map(([fId, rev], i) => {
              const f = LocalDB.findItem('users', fId);
              return `
                <div style="display:flex;align-items:center;gap:12px;padding:8px 0;${i<7?'border-bottom:1px solid var(--border-color)':''}">
                  <div style="width:32px;height:32px;border-radius:var(--radius-full);background:var(--primary-100);display:flex;align-items:center;justify-content:center;font-weight:600;font-size:0.7rem;color:var(--primary-600)">${Utils.initials(f?.name||'F')}</div>
                  <span class="text-sm" style="flex:1">${f?.name || 'Unknown'}</span>
                  <span class="text-sm font-bold" style="color:var(--primary-600)">${Utils.formatPrice(rev)}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>

      <div class="grid grid-2" style="gap:24px">
        <div class="card">
          <div style="padding:20px;border-bottom:1px solid var(--border-color)"><h3>User Registration Trend</h3></div>
          <div style="padding:20px">
            <div class="chart-placeholder" style="height:160px">
              ${[20,30,45,25,50,35,60,45,55,40,65,50].map(h => `<div class="chart-bar green" style="height:${h}%"></div>`).join('')}
            </div>
          </div>
        </div>
        <div class="card">
          <div style="padding:20px;border-bottom:1px solid var(--border-color)"><h3>Category Distribution</h3></div>
          <div style="padding:20px">
            ${Utils.categories().slice(0,6).map(c => {
              const count = products.filter(p => p.category === c.id).length;
              const pct = products.length ? Math.round(count/products.length*100) : 0;
              return `
                <div style="margin-bottom:8px">
                  <div style="display:flex;justify-content:space-between;font-size:0.85rem;margin-bottom:4px">
                    <span>${c.icon} ${c.name}</span><span>${count}</span>
                  </div>
                  <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `);
  },

  renderComplaints() {
    if (!Auth.requireAuth(['admin'])) return;
    const complaints = LocalDB.get('complaints', [
      { id: 'c1', user_id: 'b1', user_name: 'Ahmed Hassan', type: 'product', subject: 'Product quality issue', description: 'The tomatoes I received were not as fresh as described.', status: 'open', created_at: '2026-06-10T10:00:00Z' },
      { id: 'c2', user_id: 'f1', user_name: 'Muhammad Aslam', type: 'payment', subject: 'Payment not received', description: 'Payment for order #o1 has not been credited to my account.', status: 'in_progress', created_at: '2026-06-08T14:00:00Z' },
      { id: 'c3', user_id: 'b2', user_name: 'Sara Khan', type: 'delivery', subject: 'Late delivery', description: 'Order was supposed to arrive 2 days ago but still not delivered.', status: 'resolved', created_at: '2026-06-05T09:00:00Z' },
    ]);

    this.layout('/admin/complaints', `
      <div class="dash-header"><h1>Complaint Management</h1><p>${complaints.filter(c=>c.status==='open').length} open complaints</p></div>
      <div class="tabs" style="margin-bottom:24px">
        <button class="tab active" onclick="filterComplaints('all',this)">All (${complaints.length})</button>
        <button class="tab" onclick="filterComplaints('open',this)">Open (${complaints.filter(c=>c.status==='open').length})</button>
        <button class="tab" onclick="filterComplaints('in_progress',this)">In Progress</button>
        <button class="tab" onclick="filterComplaints('resolved',this)">Resolved</button>
      </div>
      <div id="complaintsContainer">
        ${complaints.map(c => `
          <div class="card complaint-card" data-status="${c.status}" style="margin-bottom:16px;padding:24px">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">
              <div style="display:flex;align-items:center;gap:12px">
                <span class="badge badge-${c.type==='product'?'primary':c.type==='payment'?'accent':'secondary'}">${c.type}</span>
                <h3 style="font-size:1rem">${c.subject}</h3>
              </div>
              <span class="badge ${c.status==='open'?'badge-danger':c.status==='in_progress'?'badge-warning':'badge-success'}">${c.status.replace('_',' ')}</span>
            </div>
            <p style="color:var(--text-secondary);font-size:0.9rem;margin-bottom:12px">${c.description}</p>
            <div style="display:flex;align-items:center;justify-content:space-between">
              <span class="text-sm" style="color:var(--text-tertiary)">By ${c.user_name} &bull; ${Utils.timeAgo(c.created_at)}</span>
              <div class="flex gap-8">
                ${c.status !== 'resolved' ? `<button class="btn btn-success btn-sm" onclick="resolveComplaint('${c.id}')">Resolve</button>` : ''}
                ${c.status === 'open' ? `<button class="btn btn-primary btn-sm" onclick="progressComplaint('${c.id}')">Take Action</button>` : ''}
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `);
  },

  renderCategories() {
    if (!Auth.requireAuth(['admin'])) return;
    const categories = Utils.categories();

    this.layout('/admin/categories', `
      <div class="dash-header" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px">
        <div><h1>Category Management</h1><p>${categories.length} categories</p></div>
        <button class="btn btn-primary btn-sm" onclick="showAddCategoryModal()">Add Category</button>
      </div>
      <div class="table-wrapper">
        <table>
          <thead><tr><th>Icon</th><th>Category</th><th>Slug</th><th>Products</th><th>Actions</th></tr></thead>
          <tbody>
            ${categories.map(c => `
              <tr>
                <td style="font-size:1.5rem">${c.icon}</td>
                <td><strong>${c.name}</strong></td>
                <td class="text-sm" style="color:var(--text-tertiary)">${c.id}</td>
                <td>${LocalDB.getAll('products').filter(p => p.category === c.id).length}</td>
                <td>
                  <div class="action-btns">
                    <button class="action-btn" title="Edit">&#9998;</button>
                    <button class="action-btn danger" title="Delete">&#128465;</button>
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `);
  },

  renderSettings() {
    if (!Auth.requireAuth(['admin'])) return;

    this.layout('/admin/settings', `
      <div class="dash-header"><h1>Platform Settings</h1><p>Configure platform behavior</p></div>
      <div class="card" style="padding:32px;max-width:700px;margin-bottom:24px">
        <h3 style="margin-bottom:20px">General Settings</h3>
        <div class="form-group">
          <label>Platform Name</label>
          <input type="text" value="Pakistan Farmer Direct Market">
        </div>
        <div class="form-row">
          <div class="form-group"><label>Commission Rate (%)</label><input type="number" value="5" min="0" max="50"></div>
          <div class="form-group"><label>Currency</label><input type="text" value="PKR" disabled></div>
        </div>
        <div class="form-group">
          <label>Support Email</label>
          <input type="email" value="support@pfdm.pk">
        </div>
        <div class="form-group">
          <label>Support Phone</label>
          <input type="tel" value="+92 300 1234567">
        </div>
        <button class="btn btn-primary" onclick="Toast.show('Settings saved!','success')">Save Settings</button>
      </div>

      <div class="card" style="padding:32px;max-width:700px;margin-bottom:24px">
        <h3 style="margin-bottom:20px">Notification Settings</h3>
        <label class="filter-option mb-8"><input type="checkbox" checked> Email notifications for new orders</label>
        <label class="filter-option mb-8"><input type="checkbox" checked> Email notifications for new registrations</label>
        <label class="filter-option mb-8"><input type="checkbox" checked> Admin alerts for complaints</label>
        <label class="filter-option mb-8"><input type="checkbox"> SMS notifications for urgent issues</label>
        <label class="filter-option"><input type="checkbox" checked> Weekly summary report email</label>
      </div>

      <div class="card" style="padding:32px;max-width:700px">
        <h3 style="margin-bottom:20px">Security Settings</h3>
        <label class="filter-option mb-8"><input type="checkbox" checked> Require email verification</label>
        <label class="filter-option mb-8"><input type="checkbox" checked> Farmer verification required</label>
        <label class="filter-option mb-8"><input type="checkbox" checked> Product approval required</label>
        <label class="filter-option mb-8"><input type="checkbox" checked> Rate limiting on API</label>
        <label class="filter-option"><input type="checkbox" checked> Activity logging</label>
      </div>
    `);
  }
};

/* ============================================
   ADMIN ACTION HANDLERS
   ============================================ */
function approveProduct(id) {
  LocalDB.updateItem('products', id, { status: 'approved' });
  Toast.show('Product approved', 'success');
  const path = Router.currentRoute;
  if (path.includes('/admin/products')) AdminDashboard.renderProducts();
  else if (path.includes('/admin/dashboard')) AdminDashboard.render();
  else if (path.includes('/farmer')) FarmerDashboard.renderProducts();
}

function rejectProduct(id) {
  LocalDB.updateItem('products', id, { status: 'rejected' });
  Toast.show('Product rejected', 'info');
  const path = Router.currentRoute;
  if (path.includes('/admin/products')) AdminDashboard.renderProducts();
  else AdminDashboard.render();
}

function verifyUser(id) {
  LocalDB.updateItem('users', id, { verified: true });
  Toast.show('User verified', 'success');
  AdminDashboard.renderUsers();
}

function toggleUserSuspend(id) {
  const user = LocalDB.findItem('users', id);
  const suspended = !user?.suspended;
  LocalDB.updateItem('users', id, { suspended });
  Toast.show(suspended ? 'User suspended' : 'User activated', suspended ? 'warning' : 'success');
  AdminDashboard.renderUsers();
}

function filterAdminUsers(query) {
  const q = query.toLowerCase();
  document.querySelectorAll('#adminUsersTable tbody tr').forEach(tr => {
    tr.style.display = tr.dataset.search?.includes(q) ? '' : 'none';
  });
}

function filterAdminUserRole(role, btn) {
  btn.closest('.tabs').querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('#adminUsersTable tbody tr').forEach(tr => {
    tr.style.display = role === 'all' || tr.dataset.role === role ? '' : 'none';
  });
}

function filterAdminProducts(status, btn) {
  btn.closest('.tabs').querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('#adminProductsTable tbody tr').forEach(tr => {
    tr.style.display = status === 'all' || tr.dataset.status === status ? '' : 'none';
  });
}

function filterComplaints(status, btn) {
  btn.closest('.tabs').querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('.complaint-card').forEach(card => {
    card.style.display = status === 'all' || card.dataset.status === status ? '' : 'none';
  });
}

function resolveComplaint(id) {
  const complaints = LocalDB.get('complaints', []);
  const idx = complaints.findIndex(c => c.id === id);
  if (idx !== -1) {
    complaints[idx].status = 'resolved';
    LocalDB.set('complaints', complaints);
  }
  Toast.show('Complaint resolved', 'success');
  AdminDashboard.renderComplaints();
}

function progressComplaint(id) {
  const complaints = LocalDB.get('complaints', []);
  const idx = complaints.findIndex(c => c.id === id);
  if (idx !== -1) {
    complaints[idx].status = 'in_progress';
    LocalDB.set('complaints', complaints);
  }
  Toast.show('Complaint taken under review', 'info');
  AdminDashboard.renderComplaints();
}

function showAddCategoryModal() {
  openModal(`
    <div class="modal-header">
      <h2>Add New Category</h2>
      <button class="modal-close" onclick="closeModal()">&times;</button>
    </div>
    <div class="modal-body">
      <div class="form-group"><label>Category Name</label><input type="text" placeholder="e.g. Organic Fruits"></div>
      <div class="form-group"><label>Icon (Emoji)</label><input type="text" placeholder="e.g. 🍎" maxlength="2"></div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="Toast.show('Category added!','success');closeModal()">Add Category</button>
    </div>
  `);
}

window.AdminDashboard = AdminDashboard;
