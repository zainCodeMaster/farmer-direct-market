/* ============================================
   NOTIFICATIONS MODULE - PFDM
   ============================================ */

const Notifs = {
  list: [],

  init() {
    this.load();
    this.updateBadge();
  },

  load() {
    const userId = Auth.currentUser?.id;
    this.list = LocalDB.getAll('notifications')
      .filter(n => !userId || n.user_id === userId || n.user_id === 'all')
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  getUnread() {
    return this.list.filter(n => !n.read);
  },

  updateBadge() {
    const badge = document.getElementById('notifBadge');
    const count = this.getUnread().length;
    if (badge) {
      badge.textContent = count;
      badge.setAttribute('data-count', count);
      badge.style.display = count > 0 ? 'flex' : 'none';
    }
  },

  render() {
    const body = document.getElementById('notifPanelBody');
    if (!body) return;

    if (this.list.length === 0) {
      body.innerHTML = '<div class="notif-empty">No notifications yet</div>';
      return;
    }

    body.innerHTML = this.list.map(n => `
      <div class="notif-item ${n.read ? '' : 'unread'}" onclick="Notifs.markRead('${n.id}')">
        <div class="notif-icon ${n.type}">
          ${n.type === 'order' ? '&#128230;' : n.type === 'message' ? '&#128172;' : '&#9888;'}
        </div>
        <div class="notif-content">
          <p>${n.title}</p>
          <span>${n.message} &bull; ${Utils.timeAgo(n.created_at)}</span>
        </div>
      </div>
    `).join('');
  },

  add(type, title, message, userId) {
    const notif = {
      id: Utils.id(),
      user_id: userId || Auth.currentUser?.id || 'all',
      type,
      title,
      message,
      read: false,
      created_at: new Date().toISOString(),
    };
    LocalDB.addItem('notifications', notif);
    this.list.unshift(notif);
    this.updateBadge();
    this.render();

    // Also show toast
    Toast.show(title, type === 'order' ? 'info' : type === 'message' ? 'success' : 'warning');
  },

  markRead(id) {
    LocalDB.updateItem('notifications', id, { read: true });
    this.load();
    this.updateBadge();
    this.render();
  },

  markAllRead() {
    this.list.forEach(n => {
      if (!n.read) LocalDB.updateItem('notifications', n.id, { read: true });
    });
    this.load();
    this.updateBadge();
    this.render();
  }
};

/* ============================================
   TOAST MODULE
   ============================================ */
const Toast = {
  show(message, type = 'info', duration = 4000) {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const icons = { success: '&#10003;', error: '&#10007;', warning: '&#9888;', info: '&#8505;' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <div class="toast-icon">${icons[type] || icons.info}</div>
      <span>${message}</span>
      <span class="toast-close" onclick="this.parentElement.classList.add('removing');setTimeout(()=>this.parentElement.remove(),300)">&times;</span>
    `;
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('removing');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }
};

window.Notifs = Notifs;
window.Toast = Toast;
window.toggleNotifPanel = () => {
  const panel = document.getElementById('notifPanel');
  panel.classList.toggle('open');
  if (panel.classList.contains('open')) Notifs.render();
};
window.markAllRead = () => Notifs.markAllRead();
