/* ============================================
   UTILITIES - PFDM
   ============================================ */

const Utils = {
  // Format currency in PKR
  formatPrice(price) {
    return 'Rs ' + Number(price).toLocaleString('en-PK');
  },

  // Format date
  formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' });
  },

  // Format relative time
  timeAgo(dateStr) {
    const now = new Date();
    const d = new Date(dateStr);
    const diff = Math.floor((now - d) / 1000);
    if (diff < 60) return 'just now';
    if (diff < 3600) return Math.floor(diff / 60) + 'm ago';
    if (diff < 86400) return Math.floor(diff / 3600) + 'h ago';
    if (diff < 604800) return Math.floor(diff / 86400) + 'd ago';
    return this.formatDate(dateStr);
  },

  // Generate star HTML
  starsHTML(rating, max = 5) {
    let html = '';
    for (let i = 1; i <= max; i++) {
      html += i <= Math.round(rating)
        ? '<span>&#9733;</span>'
        : '<span class="empty">&#9733;</span>';
    }
    return `<span class="stars">${html}</span>`;
  },

  // Truncate text
  truncate(str, len = 100) {
    if (!str) return '';
    return str.length > len ? str.slice(0, len) + '...' : str;
  },

  // Generate random ID
  id() {
    return '_' + Math.random().toString(36).substr(2, 9);
  },

  // Debounce
  debounce(fn, delay = 300) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  },

  // Simple template engine
  render(templateId, data) {
    let tpl = document.getElementById(templateId)?.innerHTML || '';
    Object.keys(data).forEach(key => {
      tpl = tpl.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), data[key]);
    });
    return tpl;
  },

  // Get initials
  initials(name) {
    if (!name) return 'U';
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  },

  // Validate email
  isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  },

  // Validate phone
  isValidPhone(phone) {
    return /^(\+92|0)[0-9]{10}$/.test(phone.replace(/[\s-]/g, ''));
  },

  // Slugify
  slugify(str) {
    return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  },

  // Get province list
  provinces() {
    return ['Punjab', 'Sindh', 'Khyber Pakhtunkhwa', 'Balochistan', 'Gilgit-Baltistan', 'Azad Jammu & Kashmir', 'Islamabad Capital Territory'];
  },

  // Get city list
  cities() {
    return ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar', 'Quetta', 'Sialkot', 'Gujranwala', 'Hyderabad', 'Bahawalpur', 'Sargodha', 'Sukkur', 'Larkana', 'Abbottabad', 'Mardan', 'Muzaffarabad', 'Gilgit', 'Skardu', 'Muzaffarabad', 'Mirpur'];
  },

  // Get categories
  categories() {
    return [
      { id: 'fruits', name: 'Fruits', icon: '🍎', count: 156 },
      { id: 'vegetables', name: 'Vegetables', icon: '🥬', count: 203 },
      { id: 'grains', name: 'Grains & Cereals', icon: '🌾', count: 89 },
      { id: 'dairy', name: 'Dairy Products', icon: '🥛', count: 67 },
      { id: 'meat', name: 'Meat & Poultry', icon: '🍗', count: 45 },
      { id: 'spices', name: 'Spices & Herbs', icon: '🌶️', count: 78 },
      { id: 'pulses', name: 'Pulses & Lentils', icon: '🫘', count: 54 },
      { id: 'oils', name: 'Oils & Ghee', icon: '🫒', count: 32 },
      { id: 'honey', name: 'Honey & Preserves', icon: '🍯', count: 23 },
      { id: 'organic', name: 'Organic Products', icon: '🌿', count: 41 },
      { id: 'dry-fruits', name: 'Dry Fruits & Nuts', icon: '🥜', count: 56 },
      { id: 'flowers', name: 'Flowers & Plants', icon: '🌺', count: 18 },
    ];
  },

  // Delivery options
  deliveryOptions() {
    return ['Self Delivery', 'Courier Service', 'Pickup from Farm', 'Local Transport'];
  },

  // Order statuses
  orderStatuses() {
    return ['pending', 'accepted', 'processing', 'shipped', 'delivered', 'cancelled'];
  },

  // Status color class
  statusClass(status) {
    return status;
  },

  // Status label
  statusLabel(status) {
    return status.charAt(0).toUpperCase() + status.slice(1);
  }
};

// Make globally available
window.Utils = Utils;
