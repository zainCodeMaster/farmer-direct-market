/* ============================================
   BUYER DASHBOARD MODULE - PFDM
   ============================================ */

const BuyerDashboard = {
  getSidebar(active) {
    const links = [
      { path: '/buyer/dashboard', icon: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>', label: 'Overview' },
      { path: '/buyer/orders', icon: '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>', label: 'Orders', badge: this.getActiveOrderCount() },
      { path: '/buyer/wishlist', icon: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>', label: 'Wishlist' },
      { path: '/buyer/messages', icon: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>', label: 'Messages', badge: Chat.getUnreadCount() },
      { path: '/buyer/reviews', icon: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>', label: 'Reviews' },
      { path: '/buyer/profile', icon: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>', label: 'Profile' },
      { path: '/buyer/notifications', icon: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>', label: 'Notifications' },
    ];

    return `
      <div class="sidebar">
        <div class="sidebar-section">
          <h4>Buyer Dashboard</h4>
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

  getActiveOrderCount() {
    return LocalDB.getAll('orders').filter(o => o.buyer_id === Auth.currentUser?.id && !['delivered','cancelled'].includes(o.status)).length;
  },

  layout(active, content) {
    if (!Auth.requireAuth(['buyer'])) return;
    Pages.setPage(`
      <div class="dashboard-layout">
        ${this.getSidebar(active)}
        <div class="dashboard-content">
          <div class="mobile-dash-nav">
            ${['dashboard','orders','wishlist','messages','reviews','profile'].map(p => `
              <button class="${active === '/buyer/'+p ? 'active' : ''}" onclick="Router.navigate('/buyer/${p}')">${p.replace(/\b\w/g,c=>c.toUpperCase())}</button>
            `).join('')}
          </div>
          ${content}
        </div>
      </div>
    `);
  },

  render() {
    if (!Auth.requireAuth(['buyer'])) return;
    const user = Auth.currentUser;
    const orders = LocalDB.getAll('orders').filter(o => o.buyer_id === user.id);
    const totalSpent = orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0);
    const activeOrders = orders.filter(o => !['delivered','cancelled'].includes(o.status));
    const wishlist = LocalDB.get('wishlist', []);
    const wishlistProducts = wishlist.map(id => LocalDB.findItem('products', id)).filter(Boolean);

    this.layout('/buyer/dashboard', `
      <div class="dash-header">
        <h1>Dashboard Overview</h1>
        <p>Welcome back, ${user.name}!</p>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon green">&#128176;</div>
          <div class="stat-info">
            <div class="stat-value">${Utils.formatPrice(totalSpent)}</div>
            <div class="stat-label">Total Spent</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon amber">&#128230;</div>
          <div class="stat-info">
            <div class="stat-value">${orders.length}</div>
            <div class="stat-label">Total Orders</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon blue">&#128666;</div>
          <div class="stat-info">
            <div class="stat-value">${activeOrders.length}</div>
            <div class="stat-label">Active Orders</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon red">&#10084;</div>
          <div class="stat-info">
            <div class="stat-value">${wishlist.length}</div>
            <div class="stat-label">Wishlist Items</div>
          </div>
        </div>
      </div>

      <!-- Active Orders -->
      ${activeOrders.length > 0 ? `
        <div class="card" style="margin-bottom:32px">
          <div style="padding:20px;border-bottom:1px solid var(--border-color);display:flex;align-items:center;justify-content:space-between">
            <h3>Active Orders (${activeOrders.length})</h3>
            <a href="#/buyer/orders" class="btn btn-ghost btn-sm">View All</a>
          </div>
          <div class="table-wrapper" style="border:none">
            <table>
              <thead><tr><th>Order</th><th>Product</th><th>Qty</th><th>Total</th><th>Status</th><th>Tracking</th></tr></thead>
              <tbody>
                ${activeOrders.map(o => `
                  <tr>
                    <td><strong>#${o.id}</strong></td>
                    <td>${o.product_name}</td>
                    <td>${o.quantity}</td>
                    <td>${Utils.formatPrice(o.total)}</td>
                    <td><span class="order-status ${o.status}">${Utils.statusLabel(o.status)}</span></td>
                    <td>
                      ${o.status === 'shipped' ? `
                        <button class="btn btn-ghost btn-sm" onclick="showTracking('${o.id}')">Track</button>
                      ` : o.status === 'pending' ? `
                        <button class="btn btn-danger btn-sm" onclick="cancelOrder('${o.id}')">Cancel</button>
                      ` : '<span class="text-xs" style="color:var(--text-tertiary)">In progress</span>'}
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : ''}

      <!-- Wishlist Preview -->
      ${wishlistProducts.length > 0 ? `
        <div class="card" style="margin-bottom:32px">
          <div style="padding:20px;border-bottom:1px solid var(--border-color);display:flex;align-items:center;justify-content:space-between">
            <h3>Your Wishlist</h3>
            <a href="#/buyer/wishlist" class="btn btn-ghost btn-sm">View All</a>
          </div>
          <div style="padding:20px">
            <div class="product-grid" style="grid-template-columns:repeat(auto-fill,minmax(220px,1fr))">
              ${wishlistProducts.slice(0,4).map(p => Marketplace.renderProductCard(p)).join('')}
            </div>
          </div>
        </div>
      ` : ''}

      <!-- Recommended -->
      <div class="card">
        <div style="padding:20px;border-bottom:1px solid var(--border-color);display:flex;align-items:center;justify-content:space-between">
          <h3>Recommended for You</h3>
          <a href="#/marketplace" class="btn btn-ghost btn-sm">Browse All</a>
        </div>
        <div style="padding:20px">
          <div class="product-grid" style="grid-template-columns:repeat(auto-fill,minmax(220px,1fr))">
            ${LocalDB.getAll('products').filter(p => p.status === 'approved').sort((a,b) => b.rating - a.rating).slice(0,4).map(p => Marketplace.renderProductCard(p)).join('')}
          </div>
        </div>
      </div>
    `);
  },

  renderOrders() {
    if (!Auth.requireAuth(['buyer'])) return;
    const orders = LocalDB.getAll('orders').filter(o => o.buyer_id === Auth.currentUser.id).sort((a,b) => new Date(b.created_at)-new Date(a.created_at));

    this.layout('/buyer/orders', `
      <div class="dash-header"><h1>My Orders</h1><p>Track and manage all your orders</p></div>
      <div class="tabs" style="margin-bottom:24px">
        <button class="tab active" onclick="filterBuyerOrders('all',this)">All (${orders.length})</button>
        <button class="tab" onclick="filterBuyerOrders('pending',this)">Pending</button>
        <button class="tab" onclick="filterBuyerOrders('processing',this)">Processing</button>
        <button class="tab" onclick="filterBuyerOrders('shipped',this)">Shipped</button>
        <button class="tab" onclick="filterBuyerOrders('delivered',this)">Delivered</button>
      </div>
      ${orders.length > 0 ? `
        <div class="table-wrapper" id="buyerOrdersTable">
          <table>
            <thead><tr><th>Order</th><th>Product</th><th>Qty</th><th>Total</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
            <tbody>
              ${orders.map(o => {
                const farmer = LocalDB.findItem('users', o.farmer_id);
                return `
                  <tr data-status="${o.status}">
                    <td><strong>#${o.id}</strong><br><span class="text-xs" style="color:var(--text-tertiary)">${Utils.timeAgo(o.created_at)}</span></td>
                    <td>${o.product_name}<br><span class="text-xs" style="color:var(--text-tertiary)">by ${farmer?.name || 'Unknown'}</span></td>
                    <td>${o.quantity}</td>
                    <td><strong>${Utils.formatPrice(o.total)}</strong></td>
                    <td><span class="order-status ${o.status}">${Utils.statusLabel(o.status)}</span></td>
                    <td>${Utils.formatDate(o.created_at)}</td>
                    <td>
                      <div class="action-btns">
                        ${o.status === 'shipped' ? `<button class="btn btn-primary btn-sm" onclick="showTracking('${o.id}')">Track</button>` : ''}
                        ${o.status === 'pending' ? `<button class="btn btn-danger btn-sm" onclick="cancelOrder('${o.id}')">Cancel</button>` : ''}
                        ${o.status === 'delivered' ? `<button class="btn btn-ghost btn-sm" onclick="Router.navigate('/product/${o.product_id}')">Review</button>` : ''}
                        ${o.status !== 'cancelled' ? `<button class="action-btn" onclick="Chat.startConversation('${o.farmer_id}','${farmer?.name||''}')" title="Chat">&#128172;</button>` : ''}
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      ` : '<div class="empty-state"><h3>No orders yet</h3><p>Start shopping on the marketplace</p><a href="#/marketplace" class="btn btn-primary">Browse Products</a></div>'}
    `);
  },

  renderWishlist() {
    if (!Auth.requireAuth(['buyer'])) return;
    const wishlist = LocalDB.get('wishlist', []);
    const products = wishlist.map(id => LocalDB.findItem('products', id)).filter(Boolean);
    const savedFarmers = LocalDB.get('savedFarmers', []);
    const farmers = savedFarmers.map(id => LocalDB.findItem('users', id)).filter(Boolean);

    this.layout('/buyer/wishlist', `
      <div class="dash-header"><h1>Wishlist</h1><p>Products and farmers you've saved</p></div>
      <div class="tabs" style="margin-bottom:24px">
        <button class="tab active">Saved Products (${products.length})</button>
        <button class="tab">Saved Farmers (${farmers.length})</button>
      </div>
      ${products.length > 0 ? `
        <div class="product-grid">
          ${products.map(p => Marketplace.renderProductCard(p)).join('')}
        </div>
      ` : `
        <div class="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          <h3>Your wishlist is empty</h3>
          <p>Save products you're interested in</p>
          <a href="#/marketplace" class="btn btn-primary">Browse Products</a>
        </div>
      `}
    `);
  },

  renderMessages() {
    if (!Auth.requireAuth(['buyer'])) return;
    this.layout('/buyer/messages', `
      <div class="dash-header"><h1>Messages</h1><p>Chat with farmers</p></div>
      <div id="messagesContainer" style="height:500px"></div>
    `);
    Chat.renderPage('messagesContainer');
  },

  renderReviews() {
    if (!Auth.requireAuth(['buyer'])) return;
    const reviews = LocalDB.getAll('reviews').filter(r => r.buyer_id === Auth.currentUser.id);

    this.layout('/buyer/reviews', `
      <div class="dash-header"><h1>My Reviews</h1><p>${reviews.length} reviews written</p></div>
      ${reviews.length > 0 ? reviews.map(r => {
        const product = LocalDB.findItem('products', r.product_id);
        return `
          <div class="review-card">
            <div class="review-header">
              <div class="review-avatar" style="background:var(--accent-100);color:var(--accent-600)">${Utils.categories().find(c=>c.id===product?.category)?.icon||'&#127793;'}</div>
              <div>
                <div class="review-author">${product?.name || 'Product'}</div>
                <div class="review-date">${Utils.formatDate(r.created_at)}</div>
              </div>
              <div style="margin-left:auto">${Utils.starsHTML(r.rating)}</div>
            </div>
            <div class="review-body">${r.comment}</div>
          </div>
        `;
      }).join('') : '<div class="empty-state"><h3>No reviews yet</h3><p>Write reviews for products you\'ve purchased</p></div>'}
    `);
  },

  renderProfile() {
    if (!Auth.requireAuth(['buyer'])) return;
    const user = Auth.currentUser;
    const fullUser = LocalDB.findItem('users', user.id) || user;

    this.layout('/buyer/profile', `
      <div class="dash-header"><h1>My Profile</h1><p>Manage your account information</p></div>
      <div class="card" style="padding:32px;max-width:700px">
        <div style="display:flex;align-items:center;gap:20px;margin-bottom:32px;padding-bottom:24px;border-bottom:1px solid var(--border-color)">
          <div style="width:80px;height:80px;border-radius:var(--radius-full);background:linear-gradient(135deg,var(--secondary-500),var(--secondary-600));display:flex;align-items:center;justify-content:center;font-size:2rem;font-weight:700;color:white">${Utils.initials(user.name)}</div>
          <div>
            <h2 style="font-size:1.2rem">${user.name}</h2>
            <p class="text-sm" style="color:var(--text-secondary)">${fullUser.company || 'Individual Buyer'}</p>
            ${fullUser.verified ? '<span class="badge badge-success">Verified</span>' : ''}
          </div>
        </div>
        <form onsubmit="event.preventDefault();updateBuyerProfile()">
          <div class="form-row">
            <div class="form-group"><label>Full Name</label><input type="text" id="bProfName" value="${fullUser.name||''}"></div>
            <div class="form-group"><label>Company</label><input type="text" id="bProfCompany" value="${fullUser.company||''}"></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label>Email</label><input type="email" value="${fullUser.email||''}" disabled></div>
            <div class="form-group"><label>Phone</label><input type="tel" id="bProfPhone" value="${fullUser.phone||''}"></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label>Province</label><select id="bProfProvince">${Utils.provinces().map(p => `<option ${fullUser.province===p?'selected':''}>${p}</option>`).join('')}</select></div>
            <div class="form-group"><label>City</label><select id="bProfCity">${Utils.cities().map(c => `<option ${fullUser.city===c?'selected':''}>${c}</option>`).join('')}</select></div>
          </div>
          <button type="submit" class="btn btn-primary btn-lg">Save Profile</button>
        </form>
      </div>
    `);
  },

  renderNotifications() {
    if (!Auth.requireAuth(['buyer'])) return;
    Notifs.load();
    this.layout('/buyer/notifications', `
      <div class="dash-header" style="display:flex;align-items:center;justify-content:space-between">
        <div><h1>Notifications</h1><p>${Notifs.getUnread().length} unread</p></div>
        <button class="btn btn-ghost btn-sm" onclick="Notifs.markAllRead();BuyerDashboard.renderNotifications()">Mark all read</button>
      </div>
      ${Notifs.list.length > 0 ? Notifs.list.map(n => `
        <div class="review-card ${n.read?'':'style=border-left:3px solid var(--primary-500)'}" onclick="Notifs.markRead('${n.id}');BuyerDashboard.renderNotifications()">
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
  }
};

/* ============================================
   BUYER ACTION HANDLERS
   ============================================ */
function cancelOrder(id) {
  if (!confirm('Are you sure you want to cancel this order?')) return;
  LocalDB.updateItem('orders', id, { status: 'cancelled', updated_at: new Date().toISOString() });
  Notifs.add('order', 'Order Cancelled', `Order #${id} has been cancelled.`, Auth.currentUser.id);
  Toast.show('Order cancelled', 'info');
  BuyerDashboard.renderOrders();
}

function showTracking(id) {
  const order = LocalDB.findItem('orders', id);
  if (!order) return;

  const statuses = Utils.orderStatuses().filter(s => !['cancelled'].includes(s));
  const currentIdx = statuses.indexOf(order.status);

  openModal(`
    <div class="modal-header">
      <h2>Order Tracking - #${id}</h2>
      <button class="modal-close" onclick="closeModal()">&times;</button>
    </div>
    <div class="modal-body">
      <div style="margin-bottom:20px;padding:16px;background:var(--bg-secondary);border-radius:var(--radius-lg)">
        <strong>${order.product_name}</strong> &bull; ${order.quantity} units &bull; ${Utils.formatPrice(order.total)}
      </div>
      <div class="tracking-timeline">
        ${statuses.map((s, i) => `
          <div class="tracking-step">
            <div class="tracking-dot ${i < currentIdx ? 'completed' : i === currentIdx ? 'current' : ''}">
              ${i < currentIdx ? '&#10003;' : i + 1}
            </div>
            <h4>${Utils.statusLabel(s)}</h4>
            <p>${i < currentIdx ? 'Completed' : i === currentIdx ? 'Current status' : 'Pending'}</p>
          </div>
        `).join('')}
      </div>
      <div style="margin-top:20px;padding:16px;background:var(--bg-secondary);border-radius:var(--radius-lg)">
        <div class="text-sm"><strong>Delivery Address:</strong> ${order.delivery_address}</div>
        <div class="text-sm" style="margin-top:4px"><strong>Estimated Delivery:</strong> 2-3 business days</div>
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-ghost" onclick="closeModal()">Close</button>
    </div>
  `);
}

function updateBuyerProfile() {
  const user = Auth.currentUser;
  LocalDB.updateItem('users', user.id, {
    name: document.getElementById('bProfName').value,
    company: document.getElementById('bProfCompany').value,
    phone: document.getElementById('bProfPhone').value,
    province: document.getElementById('bProfProvince').value,
    city: document.getElementById('bProfCity').value,
  });
  const updated = LocalDB.findItem('users', user.id);
  Auth.currentUser = updated;
  LocalDB.set('currentUser', updated);
  Auth.updateUI();
  Toast.show('Profile updated!', 'success');
}

function filterBuyerOrders(status, btn) {
  btn.closest('.tabs').querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('#buyerOrdersTable tbody tr').forEach(tr => {
    tr.style.display = status === 'all' || tr.dataset.status === status ? '' : 'none';
  });
}

window.BuyerDashboard = BuyerDashboard;
