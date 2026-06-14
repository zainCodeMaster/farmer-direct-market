/* ============================================
   DATABASE MODULE - PFDM (Supabase)
   ============================================ */

const DB = {
  client: null,

  init() {
    const url = window.__SUPABASE_URL__ || '';
    const key = window.__SUPABASE_ANON_KEY__ || '';
    if (url && key && typeof supabase !== 'undefined') {
      try {
        this.client = supabase.createClient(url, key);
        console.log('Supabase client connected');
      } catch (e) {
        console.warn('Supabase init failed, running in demo mode:', e.message);
      }
    } else {
      console.log('Running in local demo mode (no Supabase connection)');
    }
  },

  // Generic query helpers
  async from(table) {
    if (!this.client) return null;
    return this.client.from(table);
  },

  async select(table, columns = '*', filters = {}) {
    if (!this.client) return { data: null, error: 'No client' };
    let query = this.client.from(table).select(columns);
    Object.entries(filters).forEach(([key, val]) => {
      if (typeof val === 'object' && val.op) {
        query = query[key](val.op, val.value);
      } else {
        query = query.eq(key, val);
      }
    });
    return query;
  },

  async insert(table, data) {
    if (!this.client) return { data: null, error: 'No client' };
    return this.client.from(table).insert(data);
  },

  async update(table, data, filters = {}) {
    if (!this.client) return { data: null, error: 'No client' };
    let query = this.client.from(table).update(data);
    Object.entries(filters).forEach(([key, val]) => {
      query = query.eq(key, val);
    });
    return query;
  },

  async delete(table, filters = {}) {
    if (!this.client) return { data: null, error: 'No client' };
    let query = this.client.from(table).delete();
    Object.entries(filters).forEach(([key, val]) => {
      query = query.eq(key, val);
    });
    return query;
  },

  // Auth helpers
  async signUp(email, password, metadata = {}) {
    if (!this.client) return { data: null, error: 'No client' };
    return this.client.auth.signUp({
      email,
      password,
      options: { data: metadata }
    });
  },

  async signIn(email, password) {
    if (!this.client) return { data: null, error: 'No client' };
    return this.client.auth.signInWithPassword({ email, password });
  },

  async signOut() {
    if (!this.client) return;
    return this.client.auth.signOut();
  },

  async getSession() {
    if (!this.client) return null;
    const { data } = await this.client.auth.getSession();
    return data.session;
  },

  async getUser() {
    if (!this.client) return null;
    const { data } = await this.client.auth.getUser();
    return data.user;
  },

  onAuthChange(callback) {
    if (!this.client) return;
    this.client.auth.onAuthStateChange(callback);
  }
};

// Local storage fallback for demo
const LocalDB = {
  _data: {},

  _getKey(key) { return `pfdm_${key}`; },

  set(key, value) {
    try {
      localStorage.setItem(this._getKey(key), JSON.stringify(value));
    } catch (e) { this._data[key] = value; }
  },

  get(key, defaultVal = null) {
    try {
      const v = localStorage.getItem(this._getKey(key));
      return v ? JSON.parse(v) : defaultVal;
    } catch (e) { return this._data[key] || defaultVal; }
  },

  remove(key) {
    try { localStorage.removeItem(this._getKey(key)); } catch (e) { delete this._data[key]; }
  },

  // Get all items of a type
  getAll(type) {
    return this.get(type, []);
  },

  // Add item to collection
  addItem(type, item) {
    const items = this.getAll(type);
    item.id = item.id || Utils.id();
    item.created_at = item.created_at || new Date().toISOString();
    items.push(item);
    this.set(type, items);
    return item;
  },

  // Update item in collection
  updateItem(type, id, updates) {
    const items = this.getAll(type);
    const idx = items.findIndex(i => i.id === id);
    if (idx !== -1) {
      items[idx] = { ...items[idx], ...updates, updated_at: new Date().toISOString() };
      this.set(type, items);
      return items[idx];
    }
    return null;
  },

  // Delete item
  deleteItem(type, id) {
    const items = this.getAll(type).filter(i => i.id !== id);
    this.set(type, items);
  },

  // Find item by id
  findItem(type, id) {
    return this.getAll(type).find(i => i.id === id) || null;
  },

  // Seed demo data
  seedData() {
    if (this.get('seeded')) return;

    // Demo farmers
    const farmers = [
      { id: 'f1', name: 'Muhammad Aslam', email: 'aslam@farm.pk', role: 'farmer', phone: '+92 300 1111111', province: 'Punjab', city: 'Lahore', farm_name: 'Aslam Organic Farm', farm_description: 'Family-owned organic farm producing fresh vegetables and fruits since 1985.', verified: true, avatar: null, rating: 4.8, total_sales: 2340, joined: '2025-03-15' },
      { id: 'f2', name: 'Fatima Bibi', email: 'fatima@farm.pk', role: 'farmer', phone: '+92 301 2222222', province: 'Sindh', city: 'Hyderabad', farm_name: 'Fatima Dairy & Grains', farm_description: 'Premium quality dairy products and organic grains from Sindh.', verified: true, avatar: null, rating: 4.6, total_sales: 1890, joined: '2025-05-20' },
      { id: 'f3', name: 'Khan Muhammad', email: 'khan@farm.pk', role: 'farmer', phone: '+92 302 3333333', province: 'Khyber Pakhtunkhwa', city: 'Peshawar', farm_name: 'Khan Fruits Orchard', farm_description: 'Orchard specializing in premium quality apples, peaches, and cherries.', verified: false, avatar: null, rating: 4.3, total_sales: 750, joined: '2025-08-10' },
      { id: 'f4', name: 'Rashid Ahmed', email: 'rashid@farm.pk', role: 'farmer', phone: '+92 303 4444444', province: 'Punjab', city: 'Multan', farm_name: 'Rashid Mango Farm', farm_description: 'Home of the finest mangoes in Punjab - Chaunsa, Anwar Ratol, and Sindhri varieties.', verified: true, avatar: null, rating: 4.9, total_sales: 3200, joined: '2025-01-08' },
      { id: 'f5', name: 'Zainab Shah', email: 'zainab@farm.pk', role: 'farmer', phone: '+92 304 5555555', province: 'Balochistan', city: 'Quetta', farm_name: 'Zainab Dry Fruits', farm_description: 'Premium dry fruits and nuts from the mountains of Balochistan.', verified: true, avatar: null, rating: 4.7, total_sales: 1120, joined: '2025-04-22' },
    ];

    // Demo buyers
    const buyers = [
      { id: 'b1', name: 'Ahmed Hassan', email: 'ahmed@buyer.pk', role: 'buyer', phone: '+92 311 6666666', province: 'Punjab', city: 'Lahore', company: 'Hassan Restaurants', verified: true },
      { id: 'b2', name: 'Sara Khan', email: 'sara@buyer.pk', role: 'buyer', phone: '+92 312 7777777', province: 'Sindh', city: 'Karachi', company: 'FreshMart Supermarket', verified: true },
      { id: 'b3', name: 'Ali Raza', email: 'ali@buyer.pk', role: 'buyer', phone: '+92 313 8888888', province: 'Islamabad Capital Territory', city: 'Islamabad', company: null, verified: false },
    ];

    // Demo products
    const products = [
      { id: 'p1', farmer_id: 'f1', name: 'Organic Tomatoes', category: 'vegetables', description: 'Fresh, vine-ripened organic tomatoes grown without pesticides. Perfect for salads and cooking.', price: 120, unit: 'per kg', quantity: 500, min_order: 10, images: [], harvest_date: '2026-06-01', delivery: ['Self Delivery', 'Courier Service'], status: 'approved', is_organic: true, is_fresh: true, rating: 4.7, review_count: 23, province: 'Punjab', city: 'Lahore' },
      { id: 'p2', farmer_id: 'f1', name: 'Green Chili Peppers', category: 'vegetables', description: 'Spicy green chilies perfect for Pakistani cuisine. Hand-picked and sorted.', price: 180, unit: 'per kg', quantity: 200, min_order: 5, images: [], harvest_date: '2026-06-05', delivery: ['Self Delivery'], status: 'approved', is_organic: true, is_fresh: true, rating: 4.5, review_count: 15, province: 'Punjab', city: 'Lahore' },
      { id: 'p3', farmer_id: 'f2', name: 'Pure Buffalo Milk', category: 'dairy', description: 'Fresh buffalo milk delivered daily. No preservatives or additives.', price: 250, unit: 'per litre', quantity: 100, min_order: 5, images: [], harvest_date: '2026-06-10', delivery: ['Self Delivery', 'Local Transport'], status: 'approved', is_organic: true, is_fresh: true, rating: 4.8, review_count: 42, province: 'Sindh', city: 'Hyderabad' },
      { id: 'p4', farmer_id: 'f4', name: 'Chaunsa Mango', category: 'fruits', description: 'Premium Chaunsa mangoes - the king of Pakistani mangoes. Sweet, aromatic, and perfectly ripe.', price: 350, unit: 'per kg', quantity: 2000, min_order: 5, images: [], harvest_date: '2026-06-08', delivery: ['Courier Service', 'Self Delivery'], status: 'approved', is_organic: false, is_fresh: true, rating: 4.9, review_count: 67, province: 'Punjab', city: 'Multan' },
      { id: 'p5', farmer_id: 'f4', name: 'Anwar Ratol Mango', category: 'fruits', description: 'The legendary Anwar Ratol - small but incredibly sweet and flavourful mango variety.', price: 500, unit: 'per kg', quantity: 800, min_order: 2, images: [], harvest_date: '2026-06-06', delivery: ['Courier Service'], status: 'approved', is_organic: false, is_fresh: true, rating: 5.0, review_count: 89, province: 'Punjab', city: 'Multan' },
      { id: 'p6', farmer_id: 'f3', name: 'Red Apples', category: 'fruits', description: 'Crisp, juicy red apples from the orchards of Swat. Perfect for eating and juicing.', price: 280, unit: 'per kg', quantity: 600, min_order: 10, images: [], harvest_date: '2026-05-25', delivery: ['Courier Service', 'Local Transport'], status: 'approved', is_organic: false, is_fresh: true, rating: 4.4, review_count: 18, province: 'Khyber Pakhtunkhwa', city: 'Peshawar' },
      { id: 'p7', farmer_id: 'f5', name: 'Premium Walnuts', category: 'dry-fruits', description: 'High-quality walnuts from the valleys of Balochistan. Rich in omega-3 fatty acids.', price: 1800, unit: 'per kg', quantity: 300, min_order: 1, images: [], harvest_date: '2026-04-15', delivery: ['Courier Service'], status: 'approved', is_organic: true, is_fresh: false, rating: 4.6, review_count: 34, province: 'Balochistan', city: 'Quetta' },
      { id: 'p8', farmer_id: 'f5', name: 'Dried Apricots', category: 'dry-fruits', description: 'Sun-dried apricots from Hunza. Naturally sweet with no added sugar.', price: 1200, unit: 'per kg', quantity: 150, min_order: 1, images: [], harvest_date: '2026-03-20', delivery: ['Courier Service'], status: 'approved', is_organic: true, is_fresh: false, rating: 4.8, review_count: 28, province: 'Balochistan', city: 'Quetta' },
      { id: 'p9', farmer_id: 'f2', name: 'Organic Basmati Rice', category: 'grains', description: 'Premium quality organic Basmati rice. Long grain, aromatic, perfect for biryani and pulao.', price: 320, unit: 'per kg', quantity: 5000, min_order: 25, images: [], harvest_date: '2026-05-10', delivery: ['Self Delivery', 'Courier Service', 'Local Transport'], status: 'approved', is_organic: true, is_fresh: false, rating: 4.7, review_count: 51, province: 'Sindh', city: 'Hyderabad' },
      { id: 'p10', farmer_id: 'f1', name: 'Fresh Spinach', category: 'vegetables', description: 'Dark green, nutrient-rich spinach leaves. Perfect for saag and salads.', price: 80, unit: 'per kg', quantity: 300, min_order: 5, images: [], harvest_date: '2026-06-09', delivery: ['Self Delivery'], status: 'approved', is_organic: true, is_fresh: true, rating: 4.3, review_count: 12, province: 'Punjab', city: 'Lahore' },
      { id: 'p11', farmer_id: 'f3', name: 'Peaches', category: 'fruits', description: 'Juicy, sweet peaches from the Swat Valley. Available in white and yellow varieties.', price: 220, unit: 'per kg', quantity: 400, min_order: 5, images: [], harvest_date: '2026-06-03', delivery: ['Courier Service'], status: 'approved', is_organic: false, is_fresh: true, rating: 4.5, review_count: 22, province: 'Khyber Pakhtunkhwa', city: 'Peshawar' },
      { id: 'p12', farmer_id: 'f2', name: 'Desi Ghee', category: 'oils', description: 'Pure desi ghee made from buffalo milk using traditional methods. No preservatives.', price: 2200, unit: 'per kg', quantity: 50, min_order: 1, images: [], harvest_date: '2026-06-01', delivery: ['Self Delivery', 'Courier Service'], status: 'approved', is_organic: true, is_fresh: true, rating: 4.9, review_count: 76, province: 'Sindh', city: 'Hyderabad' },
      { id: 'p13', farmer_id: 'f1', name: 'Red Chilli Powder', category: 'spices', description: 'Hand-ground red chilli powder from dried organic chillies. Medium to hot spice level.', price: 600, unit: 'per kg', quantity: 200, min_order: 1, images: [], harvest_date: '2026-04-01', delivery: ['Courier Service'], status: 'approved', is_organic: true, is_fresh: false, rating: 4.6, review_count: 31, province: 'Punjab', city: 'Lahore' },
      { id: 'p14', farmer_id: 'f4', name: 'Organic Honey', category: 'honey', description: 'Pure, raw honey from Multan\'s bee farms. Unprocessed and unpasteurized.', price: 1500, unit: 'per kg', quantity: 80, min_order: 1, images: [], harvest_date: '2026-05-15', delivery: ['Courier Service'], status: 'approved', is_organic: true, is_fresh: false, rating: 4.8, review_count: 45, province: 'Punjab', city: 'Multan' },
      { id: 'p15', farmer_id: 'f1', name: 'Chickpeas (Kabuli Chana)', category: 'pulses', description: 'Premium quality Kabuli chana. Perfect for making chana masala and hummus.', price: 280, unit: 'per kg', quantity: 3000, min_order: 10, images: [], harvest_date: '2026-04-20', delivery: ['Self Delivery', 'Courier Service', 'Local Transport'], status: 'approved', is_organic: false, is_fresh: false, rating: 4.4, review_count: 19, province: 'Punjab', city: 'Lahore' },
      { id: 'p16', farmer_id: 'f4', name: 'Fresh Chicken', category: 'meat', description: 'Free-range, farm-fresh chicken. No hormones or antibiotics used.', price: 550, unit: 'per kg', quantity: 100, min_order: 2, images: [], harvest_date: '2026-06-11', delivery: ['Self Delivery'], status: 'approved', is_organic: true, is_fresh: true, rating: 4.5, review_count: 27, province: 'Punjab', city: 'Multan' },
    ];

    // Demo orders
    const orders = [
      { id: 'o1', buyer_id: 'b1', farmer_id: 'f4', product_id: 'p4', product_name: 'Chaunsa Mango', quantity: 50, unit_price: 350, total: 17500, status: 'delivered', delivery_address: '123 Food Street, Lahore', created_at: '2026-05-15T10:30:00Z', updated_at: '2026-05-18T14:00:00Z' },
      { id: 'o2', buyer_id: 'b2', farmer_id: 'f2', product_id: 'p9', quantity: 100, unit_price: 320, total: 32000, status: 'shipped', delivery_address: '456 Main Blvd, Karachi', created_at: '2026-06-01T08:00:00Z', updated_at: '2026-06-03T09:00:00Z' },
      { id: 'o3', buyer_id: 'b3', farmer_id: 'f1', product_id: 'p1', quantity: 25, unit_price: 120, total: 3000, status: 'accepted', delivery_address: '789 Blue Area, Islamabad', created_at: '2026-06-10T15:00:00Z', updated_at: '2026-06-11T08:00:00Z' },
      { id: 'o4', buyer_id: 'b1', farmer_id: 'f5', product_id: 'p7', quantity: 5, unit_price: 1800, total: 9000, status: 'pending', delivery_address: '123 Food Street, Lahore', created_at: '2026-06-11T11:00:00Z', updated_at: '2026-06-11T11:00:00Z' },
      { id: 'o5', buyer_id: 'b2', farmer_id: 'f4', product_id: 'p5', quantity: 3, unit_price: 500, total: 1500, status: 'processing', delivery_address: '456 Main Blvd, Karachi', created_at: '2026-06-09T09:00:00Z', updated_at: '2026-06-10T10:00:00Z' },
      { id: 'o6', buyer_id: 'b3', farmer_id: 'f2', product_id: 'p12', quantity: 2, unit_price: 2200, total: 4400, status: 'cancelled', delivery_address: '789 Blue Area, Islamabad', created_at: '2026-06-05T12:00:00Z', updated_at: '2026-06-06T08:00:00Z' },
    ];

    // Demo reviews
    const reviews = [
      { id: 'r1', product_id: 'p4', farmer_id: 'f4', buyer_id: 'b1', buyer_name: 'Ahmed Hassan', rating: 5, comment: 'Absolutely the best mangoes I have ever tasted! Will order again.', created_at: '2026-05-20T10:00:00Z', verified: true },
      { id: 'r2', product_id: 'p4', farmer_id: 'f4', buyer_id: 'b2', buyer_name: 'Sara Khan', rating: 5, comment: 'Perfect ripeness and incredibly sweet. My customers love them!', created_at: '2026-05-22T14:00:00Z', verified: true },
      { id: 'r3', product_id: 'p3', farmer_id: 'f2', buyer_id: 'b1', buyer_name: 'Ahmed Hassan', rating: 4, comment: 'Very fresh milk, delivered on time. Slightly creamier than expected but great quality.', created_at: '2026-06-02T08:00:00Z', verified: true },
      { id: 'r4', product_id: 'p9', farmer_id: 'f2', buyer_id: 'b3', buyer_name: 'Ali Raza', rating: 5, comment: 'The basmati rice is incredible - long grains, perfect aroma. Best for biryani!', created_at: '2026-06-05T16:00:00Z', verified: true },
      { id: 'r5', product_id: 'p7', farmer_id: 'f5', buyer_id: 'b1', buyer_name: 'Ahmed Hassan', rating: 4, comment: 'Good quality walnuts, some shells were hard to crack but the kernels were fresh.', created_at: '2026-04-25T10:00:00Z', verified: true },
    ];

    // Demo messages
    const messages = [
      { id: 'm1', from_id: 'b1', to_id: 'f4', from_name: 'Ahmed Hassan', to_name: 'Rashid Ahmed', content: 'Salam! What varieties of mangoes do you have available?', created_at: '2026-06-10T10:00:00Z', read: true },
      { id: 'm2', from_id: 'f4', to_id: 'b1', from_name: 'Rashid Ahmed', to_name: 'Ahmed Hassan', content: 'Walaikum Salam! We have Chaunsa, Anwar Ratol, and Sindhri available right now.', created_at: '2026-06-10T10:05:00Z', read: true },
      { id: 'm3', from_id: 'b1', to_id: 'f4', from_name: 'Ahmed Hassan', to_name: 'Rashid Ahmed', content: 'Great! Can I get 50kg Chaunsa at a bulk price?', created_at: '2026-06-10T10:10:00Z', read: true },
      { id: 'm4', from_id: 'f4', to_id: 'b1', from_name: 'Rashid Ahmed', to_name: 'Ahmed Hassan', content: 'For 50kg, I can offer Rs 320/kg. That is a good deal for premium quality!', created_at: '2026-06-10T10:15:00Z', read: false },
      { id: 'm5', from_id: 'b2', to_id: 'f2', from_name: 'Sara Khan', to_name: 'Fatima Bibi', content: 'Hi, do you deliver to Karachi? I need 100kg Basmati rice.', created_at: '2026-06-09T14:00:00Z', read: true },
      { id: 'm6', from_id: 'f2', to_id: 'b2', from_name: 'Fatima Bibi', to_name: 'Sara Khan', content: 'Yes! We can arrange courier delivery to Karachi. Let me check the shipping cost.', created_at: '2026-06-09T14:30:00Z', read: false },
    ];

    // Demo notifications
    const notifications = [
      { id: 'n1', user_id: 'b1', type: 'order', title: 'Order Delivered', message: 'Your order #o1 has been delivered successfully.', read: false, created_at: '2026-05-18T14:00:00Z' },
      { id: 'n2', user_id: 'b2', type: 'order', title: 'Order Shipped', message: 'Your order #o2 has been shipped and is on its way.', read: false, created_at: '2026-06-03T09:00:00Z' },
      { id: 'n3', user_id: 'b3', type: 'message', title: 'New Message', message: 'Farmer Aslam accepted your order for Organic Tomatoes.', read: false, created_at: '2026-06-11T08:00:00Z' },
      { id: 'n4', user_id: 'b1', type: 'order', title: 'New Order Update', message: 'Your order #o4 is pending farmer confirmation.', read: false, created_at: '2026-06-11T11:00:00Z' },
    ];

    this.set('users', [...farmers, ...buyers, { id: 'admin1', name: 'Admin User', email: 'admin@pfdm.pk', role: 'admin', verified: true }]);
    this.set('products', products);
    this.set('orders', orders);
    this.set('reviews', reviews);
    this.set('messages', messages);
    this.set('notifications', notifications);
    this.set('wishlist', ['p4', 'p7', 'p9']);
    this.set('comparisons', []);
    this.set('seeded', true);
  }
};

window.DB = DB;
window.LocalDB = LocalDB;
