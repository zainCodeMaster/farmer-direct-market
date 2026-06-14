/* ============================================
   APP - MAIN ROUTER & INITIALIZATION
   ============================================ */

const Router = {
  routes: {},
  currentRoute: null,

  register(path, handler) {
    this.routes[path] = handler;
  },

  navigate(path) {
    window.location.hash = '#' + path;
  },

  getCurrentPath() {
    return window.location.hash.slice(1) || '/';
  },

  resolve() {
    const hash = this.getCurrentPath();
    const path = hash.startsWith('/') ? hash : '/' + hash;
    this.currentRoute = path;

    // Close any open menus
    document.getElementById('userDropdown')?.classList.remove('open');
    document.getElementById('notifPanel')?.classList.remove('open');
    document.getElementById('mainNav')?.classList.remove('open');
    document.getElementById('mobileOverlay')?.classList.remove('open');

    // Update nav active states
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    const topLevel = '/' + path.split('/').filter(Boolean)[0];
    document.querySelector(`.nav-link[data-page="${path.split('/')[1] || 'home'}"]`)?.classList.add('active');

    // Find matching route handler
    const handler = this.routes[path];
    if (handler) {
      handler();
      return;
    }

    // Try pattern matching for dynamic routes
    for (const routePath of Object.keys(this.routes)) {
      const routeParts = routePath.split('/');
      const pathParts = path.split('/');
      if (routeParts.length !== pathParts.length) continue;

      let match = true;
      const params = {};
      for (let i = 0; i < routeParts.length; i++) {
        if (routeParts[i].startsWith(':')) {
          params[routeParts[i].slice(1)] = pathParts[i];
        } else if (routeParts[i] !== pathParts[i]) {
          match = false;
          break;
        }
      }

      if (match) {
        this.routes[routePath](params);
        return;
      }
    }

    // 404
    Pages.render404();
  },

  init() {
    window.addEventListener('hashchange', () => this.resolve());
    this.resolve();
  }
};

/* ============================================
   PAGES - ALL PAGE RENDERERS
   ============================================ */
const Pages = {
  getContentEl() {
    return document.getElementById('appContent');
  },

  setPage(html) {
    const el = this.getContentEl();
    el.innerHTML = `<div class="page-enter">${html}</div>`;
    window.scrollTo(0, 0);
  },

  render404() {
    this.setPage(`
      <div class="empty-state" style="padding:120px 20px">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="80" height="80">
          <circle cx="12" cy="12" r="10"/><path d="M16 16s-1.5-2-4-2-4 2-4 2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>
        </svg>
        <h1 style="font-size:3rem;color:var(--text-primary);margin-bottom:8px">404</h1>
        <h3>Page Not Found</h3>
        <p>The page you're looking for doesn't exist.</p>
        <a href="#/" class="btn btn-primary" style="margin-top:16px">Go Home</a>
      </div>
    `);
  },

  // ============================================
  // HOME PAGE
  // ============================================
  renderHome() {
    const categories = Utils.categories().slice(0, 8);
    const products = LocalDB.getAll('products').filter(p => p.status === 'approved').slice(0, 8);
    const farmers = LocalDB.getAll('users').filter(u => u.role === 'farmer');

    this.setPage(`
      <!-- Hero with Gradient Animation -->
      <section class="hero gradient-bg" style="padding:100px 0 80px;position:relative">
        <div class="hero-particles">
          ${Array.from({length:12}, (_, i) => `<div class="hero-particle" style="left:${5+i*8}%;top:${10+Math.random()*70}%;width:${4+Math.random()*6}px;height:${4+Math.random()*6}px;animation-delay:${i*0.3}s;animation-duration:${3+Math.random()*3}s"></div>`).join('')}
        </div>
        <div class="container" style="position:relative;z-index:1">
          <div class="hero-content">
            <h1 style="font-size:3.2rem;line-height:1.05">Buy Fresh from <span style="color:var(--accent-300)">Pakistani Farmers</span> Direct</h1>
            <p style="font-size:1.2rem;opacity:0.95;margin-bottom:36px;line-height:1.8">Eliminate middlemen. Connect directly with verified farmers across Pakistan for fair prices and the freshest produce.</p>
            <div class="hero-actions">
              <a href="#/marketplace" class="btn btn-xl" style="background:white;color:var(--primary-600);font-weight:700;padding:16px 32px">Browse Marketplace</a>
              <a href="#/register?role=farmer" class="btn btn-xl" style="border:2px solid rgba(255,255,255,0.5);color:white;padding:16px 32px">Sell as Farmer</a>
            </div>
            <div class="hero-search" style="margin-top:36px">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-tertiary)" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
              <input type="text" placeholder="Search mangoes, rice, vegetables..." id="heroSearch" onkeyup="if(event.key==='Enter')Router.navigate('/marketplace?q='+this.value)" style="font-size:1rem">
              <select onchange="this.dataset.val=this.value">
                <option value="">All Categories</option>
                ${categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
              </select>
              <button class="btn btn-primary" style="border-radius:var(--radius-full);padding:12px 28px" onclick="Router.navigate('/marketplace?q='+document.getElementById('heroSearch').value)">Search</button>
            </div>
            <div class="hero-stats" style="margin-top:36px">
              <div class="hero-stat"><div class="num counter-animate" style="font-weight:800">${farmers.length}+</div><div class="label">Verified Farmers</div></div>
              <div class="hero-stat"><div class="num counter-animate stagger-1" style="font-weight:800">${products.length}+</div><div class="label">Products Listed</div></div>
              <div class="hero-stat"><div class="num counter-animate stagger-2" style="font-weight:800">${LocalDB.getAll('orders').length}+</div><div class="label">Orders Completed</div></div>
              <div class="hero-stat"><div class="num counter-animate stagger-3" style="font-weight:800">${Utils.formatPrice(65000)}</div><div class="label">Farmer Earnings</div></div>
            </div>
          </div>
          <!-- Hero image with Pexels stock photo -->
          <div class="hero-image" style="border-radius:var(--radius-xl);overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,0.3)">
            <img src="https://images.pexels.com/photos/2132293/pexels-photo-2132293.jpeg?auto=compress&cs=tinysrgb&w=600" alt="Pakistani farm" style="width:100%;height:100%;object-fit:cover" onerror="this.parentElement.style.display='none'">
          </div>
        </div>
      </section>

      <!-- Ticker Banner -->
      <div style="background:var(--primary-50);border-top:1px solid var(--primary-100);border-bottom:1px solid var(--primary-100);padding:10px 0;overflow:hidden">
        <div class="container" style="display:flex;gap:40px;align-items:center;justify-content:center;flex-wrap:wrap;font-size:0.85rem;color:var(--primary-700)">
          <span>&#127793; 0% Middleman Fees</span>
          <span>&#128666; Pan-Pakistan Delivery</span>
          <span>&#9989; Verified Farmers Only</span>
          <span>&#128172; Direct Farmer Chat</span>
          <span>&#128176; Fair Prices Guaranteed</span>
        </div>
      </div>

      <!-- How It Works -->
      <section class="section" style="background:var(--bg-secondary)">
        <div class="container">
          <div class="wheat-divider">HOW IT WORKS</div>
          <div class="grid grid-4" style="max-width:960px;margin:0 auto">
            ${[
              { num: '1', color: 'var(--primary-100)', textColor: 'var(--primary-600)', icon: '&#128100;', title: 'Register', desc: 'Create your account as a farmer or buyer in minutes' },
              { num: '2', color: 'var(--accent-100)', textColor: 'var(--accent-600)', icon: '&#128722;', title: 'Browse & Order', desc: 'Find products and place orders directly with farmers' },
              { num: '3', color: 'var(--secondary-100)', textColor: 'var(--secondary-600)', icon: '&#128172;', title: 'Track & Chat', desc: 'Track your order and chat with farmers in real-time' },
              { num: '4', color: 'var(--success-100)', textColor: 'var(--success-600)', icon: '&#11088;', title: 'Receive & Rate', desc: 'Get your delivery and rate the experience' },
            ].map((s, i) => `
              <div class="text-center anim-fade-up stagger-${i+1}" style="padding:24px">
                <div style="width:72px;height:72px;border-radius:var(--radius-full);background:${s.color};display:flex;align-items:center;justify-content:center;margin:0 auto 16px;font-size:2rem;color:${s.textColor}">${s.icon}</div>
                <h4 style="font-size:1rem;margin-bottom:6px">${s.title}</h4>
                <p class="text-sm" style="color:var(--text-secondary)">${s.desc}</p>
              </div>
            `).join('')}
          </div>
        </div>
      </section>

      <!-- Categories -->
      <section class="section">
        <div class="container">
          <div class="section-header">
            <div><h2>Shop by Category</h2><p>Browse products by agricultural category</p></div>
            <a href="#/categories" class="btn btn-outline btn-sm">View All</a>
          </div>
          <div class="category-grid">
            ${categories.map((c, i) => `
              <a href="#/marketplace?category=${c.id}" class="category-card hover-lift anim-fade-up stagger-${i+1}">
                <div class="category-icon">${c.icon}</div>
                <h3>${c.name}</h3>
                <span>${c.count} Products</span>
              </a>
            `).join('')}
          </div>
        </div>
      </section>

      <!-- Featured Products with enhanced cards -->
      <section class="section" style="background:var(--bg-secondary)">
        <div class="container">
          <div class="section-header">
            <div><h2>Featured Products</h2><p>Hand-picked fresh products from verified farmers</p></div>
            <a href="#/marketplace" class="btn btn-primary btn-sm">View All Products</a>
          </div>
          <div class="product-grid">
            ${products.map(p => Marketplace.renderProductCard(p)).join('')}
          </div>
        </div>
      </section>

      <!-- Top Farmers with Pexels images -->
      <section class="section">
        <div class="container">
          <div class="section-header">
            <div><h2>Top Verified Farmers</h2><p>Connect with the best farmers across Pakistan</p></div>
          </div>
          <div class="grid grid-3">
            ${farmers.slice(0, 3).map((f, i) => `
              <div class="card hover-lift card-glow anim-fade-up stagger-${i+1}" style="text-align:center;padding:32px">
                <div style="width:88px;height:88px;border-radius:var(--radius-full);margin:0 auto 16px;overflow:hidden;border:3px solid var(--primary-200)">
                  <img src="https://images.pexels.com/photos/${[2132293,2132251,2132200][i]}/pexels-photo-${[2132293,2132251,2132200][i]}.jpeg?auto=compress&cs=tinysrgb&w=200" alt="${f.name}" style="width:100%;height:100%;object-fit:cover" onerror="this.style.display='none';this.parentElement.innerHTML='<div style=\\'width:88px;height:88px;border-radius:var(--radius-full);background:var(--primary-100);display:flex;align-items:center;justify-content:center;font-size:1.5rem;font-weight:700;color:var(--primary-600)\\'>${Utils.initials(f.name)}</div>'">
                </div>
                <h3 style="font-size:1.1rem;margin-bottom:4px">${f.name}</h3>
                <p class="text-sm" style="color:var(--text-tertiary);margin-bottom:4px">${f.farm_name || ''}</p>
                <p class="text-sm" style="color:var(--text-tertiary);margin-bottom:12px">${f.city}, ${f.province}</p>
                <div style="display:flex;align-items:center;justify-content:center;gap:8px;margin-bottom:16px">
                  ${Utils.starsHTML(f.rating)} <span class="text-sm">${f.rating}</span>
                  ${f.verified ? '<span class="badge badge-success"><span class="verified-dot"></span>Verified</span>' : ''}
                </div>
                <p class="text-sm" style="color:var(--text-secondary);margin-bottom:16px">${Utils.truncate(f.farm_description || '', 120)}</p>
                <button class="btn btn-outline btn-sm" onclick="Chat.startConversation('${f.id}','${f.name}')">Contact Farmer</button>
              </div>
            `).join('')}
          </div>
        </div>
      </section>

      <!-- Why Choose Us - Enhanced -->
      <section class="section" style="background:var(--bg-secondary)">
        <div class="container">
          <div class="wheat-divider">WHY CHOOSE PFDM?</div>
          <div class="grid grid-3" style="max-width:960px;margin:0 auto">
            ${[
              { icon: '&#127806;', title: 'No Middlemen', desc: 'Direct connection between farmers and buyers ensures fair prices for both parties.' },
              { icon: '&#9989;', title: 'Verified Farmers', desc: 'All farmers are verified and their products quality-checked for your assurance.' },
              { icon: '&#128666;', title: 'Fast Delivery', desc: 'Multiple delivery options with real-time tracking for your orders.' },
              { icon: '&#128176;', title: 'Fair Pricing', desc: 'Transparent pricing without middleman markup. Farmers earn more, buyers pay less.' },
              { icon: '&#128172;', title: 'Direct Chat', desc: 'Real-time messaging with farmers for negotiations and order details.' },
              { icon: '&#11088;', title: 'Reviews & Ratings', desc: 'Honest reviews from verified buyers help you choose the best products.' },
            ].map((item, i) => `
              <div class="card hover-lift anim-fade-up stagger-${i+1}" style="padding:32px;text-align:center;border:none;background:var(--bg-primary)">
                <div style="font-size:2.5rem;margin-bottom:16px">${item.icon}</div>
                <h3 style="font-size:1.1rem;margin-bottom:8px">${item.title}</h3>
                <p class="text-sm" style="color:var(--text-secondary)">${item.desc}</p>
              </div>
            `).join('')}
          </div>
        </div>
      </section>

      <!-- CTA with gradient -->
      <section class="gradient-bg" style="padding:80px 0;color:white;text-align:center">
        <div class="container">
          <h2 style="color:white;font-size:2.2rem;margin-bottom:12px">Ready to Join the Revolution?</h2>
          <p style="opacity:0.95;font-size:1.15rem;margin-bottom:36px;max-width:640px;margin-left:auto;margin-right:auto">Whether you're a farmer looking for fair prices or a buyer seeking fresh produce, PFDM is your platform.</p>
          <div style="display:flex;gap:16px;justify-content:center;flex-wrap:wrap">
            <a href="#/register?role=farmer" class="btn btn-xl" style="background:white;color:var(--primary-600);font-weight:700;padding:18px 36px">Join as Farmer</a>
            <a href="#/register?role=buyer" class="btn btn-xl" style="border:2px solid rgba(255,255,255,0.5);color:white;padding:18px 36px">Join as Buyer</a>
          </div>
        </div>
      </section>
    `);
  },

  // ============================================
  // ABOUT PAGE
  // ============================================
  renderAbout() {
    this.setPage(`
      <section class="section" style="padding-top:48px">
        <div class="container" style="max-width:800px">
          <h1 class="text-3xl mb-24" style="text-align:center">About Pakistan Farmer Direct Market</h1>
          <div class="card" style="padding:40px;margin-bottom:32px">
            <h2 class="text-xl mb-16">Our Mission</h2>
            <p style="color:var(--text-secondary);line-height:1.8;margin-bottom:24px">
              Pakistan Farmer Direct Market (PFDM) was created with a simple but powerful mission: to eliminate middlemen from the agricultural supply chain and provide a transparent marketplace where farmers can sell their products directly to buyers.
            </p>
            <p style="color:var(--text-secondary);line-height:1.8;margin-bottom:24px">
              In Pakistan, farmers often receive only 30-40% of the final market price for their produce, with the rest going to multiple layers of middlemen. PFDM changes this by connecting farmers directly with buyers, wholesalers, restaurants, supermarkets, exporters, and consumers.
            </p>
            <h2 class="text-xl mb-16" style="margin-top:32px">Our Vision</h2>
            <p style="color:var(--text-secondary);line-height:1.8;margin-bottom:24px">
              We envision a Pakistan where every farmer has access to fair markets, every buyer has access to fresh produce at reasonable prices, and the agricultural supply chain is transparent and efficient.
            </p>
            <h2 class="text-xl mb-16" style="margin-top:32px">Our Values</h2>
            <div class="grid grid-2" style="gap:20px">
              <div style="padding:20px;background:var(--bg-secondary);border-radius:var(--radius-lg)">
                <h4 style="margin-bottom:8px">Transparency</h4>
                <p class="text-sm" style="color:var(--text-secondary)">Clear pricing, direct communication, and honest reviews.</p>
              </div>
              <div style="padding:20px;background:var(--bg-secondary);border-radius:var(--radius-lg)">
                <h4 style="margin-bottom:8px">Fairness</h4>
                <p class="text-sm" style="color:var(--text-secondary)">Farmers earn more, buyers pay less - no middleman markup.</p>
              </div>
              <div style="padding:20px;background:var(--bg-secondary);border-radius:var(--radius-lg)">
                <h4 style="margin-bottom:8px">Quality</h4>
                <p class="text-sm" style="color:var(--text-secondary)">Verified farmers and quality-checked products.</p>
              </div>
              <div style="padding:20px;background:var(--bg-secondary);border-radius:var(--radius-lg)">
                <h4 style="margin-bottom:8px">Community</h4>
                <p class="text-sm" style="color:var(--text-secondary)">Building a strong agricultural community across Pakistan.</p>
              </div>
            </div>
          </div>
          <div style="text-align:center">
            <a href="#/contact" class="btn btn-primary">Contact Us</a>
          </div>
        </div>
      </section>
    `);
  },

  // ============================================
  // CONTACT PAGE
  // ============================================
  renderContact() {
    this.setPage(`
      <section class="section" style="padding-top:48px">
        <div class="container" style="max-width:900px">
          <h1 class="text-3xl mb-24" style="text-align:center">Contact Us</h1>
          <div class="grid grid-2" style="gap:32px">
            <div class="card" style="padding:32px">
              <h2 class="text-xl mb-24">Send us a Message</h2>
              <form onsubmit="event.preventDefault();Toast.show('Message sent successfully!','success')">
                <div class="form-group">
                  <label>Your Name</label>
                  <input type="text" placeholder="Enter your name" required>
                </div>
                <div class="form-group">
                  <label>Email Address</label>
                  <input type="email" placeholder="Enter your email" required>
                </div>
                <div class="form-group">
                  <label>Subject</label>
                  <select required>
                    <option value="">Select subject</option>
                    <option>General Inquiry</option>
                    <option>Farmer Support</option>
                    <option>Buyer Support</option>
                    <option>Technical Issue</option>
                    <option>Partnership</option>
                    <option>Complaint</option>
                  </select>
                </div>
                <div class="form-group">
                  <label>Message</label>
                  <textarea rows="5" placeholder="Write your message..." required style="resize:vertical"></textarea>
                </div>
                <button type="submit" class="btn btn-primary btn-block">Send Message</button>
              </form>
            </div>
            <div>
              <div class="card" style="padding:32px;margin-bottom:20px">
                <h3 class="mb-16">Contact Information</h3>
                <div style="display:flex;flex-direction:column;gap:16px">
                  <div style="display:flex;align-items:center;gap:12px">
                    <div style="width:40px;height:40px;border-radius:var(--radius-full);background:var(--primary-100);display:flex;align-items:center;justify-content:center;color:var(--primary-600)">&#128205;</div>
                    <div><strong style="font-size:0.9rem">Address</strong><br><span class="text-sm" style="color:var(--text-secondary)">Blue Area, Islamabad, Pakistan</span></div>
                  </div>
                  <div style="display:flex;align-items:center;gap:12px">
                    <div style="width:40px;height:40px;border-radius:var(--radius-full);background:var(--primary-100);display:flex;align-items:center;justify-content:center;color:var(--primary-600)">&#128222;</div>
                    <div><strong style="font-size:0.9rem">Phone</strong><br><span class="text-sm" style="color:var(--text-secondary)">+92 300 1234567</span></div>
                  </div>
                  <div style="display:flex;align-items:center;gap:12px">
                    <div style="width:40px;height:40px;border-radius:var(--radius-full);background:var(--primary-100);display:flex;align-items:center;justify-content:center;color:var(--primary-600)">&#9993;</div>
                    <div><strong style="font-size:0.9rem">Email</strong><br><span class="text-sm" style="color:var(--text-secondary)">info@pfdm.pk</span></div>
                  </div>
                  <div style="display:flex;align-items:center;gap:12px">
                    <div style="width:40px;height:40px;border-radius:var(--radius-full);background:var(--primary-100);display:flex;align-items:center;justify-content:center;color:var(--primary-600)">&#128337;</div>
                    <div><strong style="font-size:0.9rem">Working Hours</strong><br><span class="text-sm" style="color:var(--text-secondary)">Mon-Sat: 9AM - 6PM PKT</span></div>
                  </div>
                </div>
              </div>
              <div class="card" style="padding:32px">
                <h3 class="mb-16">Quick Help</h3>
                <a href="#/faq" class="btn btn-outline btn-block mb-8" style="justify-content:flex-start;gap:8px">&#128196; FAQ</a>
                <a href="#/register?role=farmer" class="btn btn-outline btn-block mb-8" style="justify-content:flex-start;gap:8px">&#127806; Register as Farmer</a>
                <a href="#/register?role=buyer" class="btn btn-outline btn-block" style="justify-content:flex-start;gap:8px">&#128722; Register as Buyer</a>
              </div>
            </div>
          </div>
        </div>
      </section>
    `);
  },

  // ============================================
  // FAQ PAGE
  // ============================================
  renderFAQ() {
    const faqs = [
      { q: 'What is Pakistan Farmer Direct Market?', a: 'PFDM is an online marketplace that directly connects Pakistani farmers with buyers, eliminating middlemen and ensuring fair prices for both parties.' },
      { q: 'How do I register as a farmer?', a: 'Click "Register" and select the "Farmer" role. Fill in your details including farm name and location. After verification, you can start listing products.' },
      { q: 'How do I register as a buyer?', a: 'Click "Register" and select the "Buyer" role. Fill in your details and start browsing and ordering products immediately.' },
      { q: 'Is there any fee to join?', a: 'Registration is completely free. We charge a small commission only when a sale is completed, ensuring zero risk for both farmers and buyers.' },
      { q: 'How does product verification work?', a: 'All products go through a review process by our admin team. Farmers are verified through their CNIC and farm documentation.' },
      { q: 'What payment methods are supported?', a: 'We support bank transfer, JazzCash, Easypaisa, and cash on delivery (COD) for select orders.' },
      { q: 'How are deliveries handled?', a: 'Farmers can choose from multiple delivery options: self-delivery, courier service, pickup from farm, or local transport. Tracking is available for all orders.' },
      { q: 'What if I have a complaint?', a: 'You can submit complaints through the Contact Us page or directly from your order dashboard. Our support team resolves issues within 48 hours.' },
      { q: 'Can I cancel an order?', a: 'Buyers can cancel orders before they are accepted by the farmer. After acceptance, cancellation requires farmer approval.' },
      { q: 'How do reviews work?', a: 'Only verified buyers who have completed an order can leave reviews. This ensures authentic and trustworthy feedback.' },
    ];

    this.setPage(`
      <section class="section" style="padding-top:48px">
        <div class="container" style="max-width:800px">
          <h1 class="text-3xl mb-24" style="text-align:center">Frequently Asked Questions</h1>
          <div style="display:flex;flex-direction:column;gap:12px">
            ${faqs.map((faq, i) => `
              <div class="card" style="overflow:visible">
                <div style="padding:20px;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:16px" onclick="this.parentElement.querySelector('.faq-answer').style.display=this.parentElement.querySelector('.faq-answer').style.display==='none'?'block':'none';this.querySelector('.faq-toggle').textContent=this.parentElement.querySelector('.faq-answer').style.display==='none'?'+':'-'">
                  <h3 style="font-size:0.95rem">${faq.q}</h3>
                  <span class="faq-toggle" style="font-size:1.2rem;color:var(--primary-600);flex-shrink:0">+</span>
                </div>
                <div class="faq-answer" style="display:none;padding:0 20px 20px;color:var(--text-secondary);font-size:0.9rem;line-height:1.7">${faq.a}</div>
              </div>
            `).join('')}
          </div>
          <div style="text-align:center;margin-top:40px">
            <p style="color:var(--text-secondary);margin-bottom:16px">Still have questions?</p>
            <a href="#/contact" class="btn btn-primary">Contact Us</a>
          </div>
        </div>
      </section>
    `);
  },

  // ============================================
  // PRIVACY POLICY
  // ============================================
  renderPrivacy() {
    this.setPage(`
      <section class="section" style="padding-top:48px">
        <div class="container" style="max-width:800px">
          <h1 class="text-3xl mb-32" style="text-align:center">Privacy Policy</h1>
          <div class="card" style="padding:40px;line-height:1.8;color:var(--text-secondary)">
            <p><strong>Last updated:</strong> June 12, 2026</p>
            <h3 style="margin-top:24px;margin-bottom:8px;color:var(--text-primary)">1. Information We Collect</h3>
            <p>We collect personal information that you provide when registering, including name, email, phone number, province, and city. For farmers, we also collect farm name and description. For buyers, we may collect company information.</p>
            <h3 style="margin-top:24px;margin-bottom:8px;color:var(--text-primary)">2. How We Use Your Information</h3>
            <p>Your information is used to provide and improve our marketplace services, facilitate communication between farmers and buyers, process orders, and send important notifications about your account and orders.</p>
            <h3 style="margin-top:24px;margin-bottom:8px;color:var(--text-primary)">3. Data Protection</h3>
            <p>We implement industry-standard security measures to protect your personal information. All data is encrypted in transit and at rest. We never share your personal information with third parties without your consent.</p>
            <h3 style="margin-top:24px;margin-bottom:8px;color:var(--text-primary)">4. Cookies</h3>
            <p>We use essential cookies to maintain your session and preferences. Analytics cookies help us improve the platform. You can disable non-essential cookies in your browser settings.</p>
            <h3 style="margin-top:24px;margin-bottom:8px;color:var(--text-primary)">5. Your Rights</h3>
            <p>You have the right to access, correct, or delete your personal data. You can also opt out of marketing communications at any time through your account settings.</p>
            <h3 style="margin-top:24px;margin-bottom:8px;color:var(--text-primary)">6. Contact</h3>
            <p>For privacy-related inquiries, contact us at privacy@pfdm.pk or call +92 300 1234567.</p>
          </div>
        </div>
      </section>
    `);
  },

  // ============================================
  // TERMS & CONDITIONS
  // ============================================
  renderTerms() {
    this.setPage(`
      <section class="section" style="padding-top:48px">
        <div class="container" style="max-width:800px">
          <h1 class="text-3xl mb-32" style="text-align:center">Terms & Conditions</h1>
          <div class="card" style="padding:40px;line-height:1.8;color:var(--text-secondary)">
            <p><strong>Effective date:</strong> June 12, 2026</p>
            <h3 style="margin-top:24px;margin-bottom:8px;color:var(--text-primary)">1. Acceptance of Terms</h3>
            <p>By using Pakistan Farmer Direct Market (PFDM), you agree to these terms and conditions. If you do not agree, please do not use our platform.</p>
            <h3 style="margin-top:24px;margin-bottom:8px;color:var(--text-primary)">2. User Accounts</h3>
            <p>You must register to use our marketplace. You are responsible for maintaining the security of your account credentials. You must provide accurate and complete information.</p>
            <h3 style="margin-top:24px;margin-bottom:8px;color:var(--text-primary)">3. Farmer Obligations</h3>
            <p>Farmers must ensure all listed products are accurately described, properly priced, and available in stated quantities. Products must comply with Pakistani food safety standards.</p>
            <h3 style="margin-top:24px;margin-bottom:8px;color:var(--text-primary)">4. Buyer Obligations</h3>
            <p>Buyers agree to honor placed orders and make timely payments. Cancellations after farmer acceptance may be subject to review.</p>
            <h3 style="margin-top:24px;margin-bottom:8px;color:var(--text-primary)">5. Payments</h3>
            <p>PFDM facilitates transactions between farmers and buyers. A platform commission is charged on completed sales. Payment methods include bank transfer, mobile wallets, and COD.</p>
            <h3 style="margin-top:24px;margin-bottom:8px;color:var(--text-primary)">6. Dispute Resolution</h3>
            <p>Disputes between parties should first be addressed through our chat system. If unresolved, either party can submit a complaint through the platform for mediation.</p>
            <h3 style="margin-top:24px;margin-bottom:8px;color:var(--text-primary)">7. Liability</h3>
            <p>PFDM acts as a marketplace platform and is not liable for the quality of products, delivery delays, or disputes between users. We facilitate but do not guarantee transactions.</p>
          </div>
        </div>
      </section>
    `);
  },

  // ============================================
  // LOGIN PAGE
  // ============================================
  renderLogin() {
    if (Auth.isLoggedIn()) { Router.navigate('/dashboard'); return; }

    this.setPage(`
      <div class="auth-page">
        <div class="auth-card">
          <h1>Welcome Back</h1>
          <p class="auth-subtitle">Sign in to your PFDM account</p>
          <form id="loginForm" onsubmit="handleLogin(event)">
            <div class="form-group">
              <label>Email Address</label>
              <div class="input-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                <input type="email" id="loginEmail" placeholder="Enter your email" required>
              </div>
            </div>
            <div class="form-group">
              <label>Password</label>
              <div class="input-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                <input type="password" id="loginPassword" placeholder="Enter your password" required>
              </div>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px">
              <label class="checkbox-group" style="margin-bottom:0"><input type="checkbox"> Remember me</label>
              <a href="#/forgot-password" style="font-size:0.85rem">Forgot password?</a>
            </div>
            <div id="loginError" style="display:none;color:var(--error-500);font-size:0.85rem;margin-bottom:12px"></div>
            <button type="submit" class="btn btn-primary btn-block btn-lg">Sign In</button>
          </form>
          <div class="auth-divider">or</div>
          <div style="display:flex;flex-direction:column;gap:8px">
            <button class="btn btn-outline btn-block" onclick="handleDemoLogin('farmer')">Demo Login as Farmer</button>
            <button class="btn btn-outline btn-block" onclick="handleDemoLogin('buyer')">Demo Login as Buyer</button>
            <button class="btn btn-outline btn-block" onclick="handleDemoLogin('admin')">Demo Login as Admin</button>
          </div>
          <div class="auth-footer">Don't have an account? <a href="#/register">Register now</a></div>
        </div>
      </div>
    `);
  },

  // ============================================
  // REGISTER PAGE
  // ============================================
  renderRegister(role) {
    if (Auth.isLoggedIn()) { Router.navigate('/dashboard'); return; }
    const selectedRole = role || 'buyer';

    this.setPage(`
      <div class="auth-page">
        <div class="auth-card" style="max-width:520px">
          <h1>Create Account</h1>
          <p class="auth-subtitle">Join PFDM and start buying or selling directly</p>
          <div class="role-selector">
            <div class="role-option ${selectedRole === 'farmer' ? 'selected' : ''}" onclick="selectRole('farmer')">
              <div class="role-icon">&#127806;</div>
              <h4>Farmer</h4>
              <p>Sell your products</p>
            </div>
            <div class="role-option ${selectedRole === 'buyer' ? 'selected' : ''}" onclick="selectRole('buyer')">
              <div class="role-icon">&#128722;</div>
              <h4>Buyer</h4>
              <p>Buy fresh produce</p>
            </div>
          </div>
          <form id="registerForm" onsubmit="handleRegister(event)">
            <input type="hidden" id="regRole" value="${selectedRole}">
            <div class="form-row">
              <div class="form-group">
                <label>Full Name</label>
                <input type="text" id="regName" placeholder="Your full name" required>
              </div>
              <div class="form-group">
                <label>Phone Number</label>
                <input type="tel" id="regPhone" placeholder="+92 300 0000000" required>
              </div>
            </div>
            <div class="form-group">
              <label>Email Address</label>
              <input type="email" id="regEmail" placeholder="your@email.com" required>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Province</label>
                <select id="regProvince" required>
                  <option value="">Select Province</option>
                  ${Utils.provinces().map(p => `<option>${p}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label>City</label>
                <select id="regCity" required>
                  <option value="">Select City</option>
                  ${Utils.cities().map(c => `<option>${c}</option>`).join('')}
                </select>
              </div>
            </div>
            <div id="farmerFields" style="display:${selectedRole === 'farmer' ? 'block' : 'none'}">
              <div class="form-group">
                <label>Farm Name</label>
                <input type="text" id="regFarmName" placeholder="Your farm name">
              </div>
              <div class="form-group">
                <label>Farm Description</label>
                <textarea id="regFarmDesc" rows="3" placeholder="Describe your farm..." style="resize:vertical"></textarea>
              </div>
            </div>
            <div id="buyerFields" style="display:${selectedRole === 'buyer' ? 'block' : 'none'}">
              <div class="form-group">
                <label>Company (Optional)</label>
                <input type="text" id="regCompany" placeholder="Your company name">
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Password</label>
                <input type="password" id="regPassword" placeholder="Min 8 characters" required minlength="8">
              </div>
              <div class="form-group">
                <label>Confirm Password</label>
                <input type="password" id="regConfirm" placeholder="Re-enter password" required>
              </div>
            </div>
            <div class="checkbox-group mb-16">
              <input type="checkbox" id="regTerms" required>
              <label for="regTerms" style="font-size:0.85rem;margin-bottom:0">I agree to the <a href="#/terms">Terms & Conditions</a></label>
            </div>
            <div id="regError" style="display:none;color:var(--error-500);font-size:0.85rem;margin-bottom:12px"></div>
            <button type="submit" class="btn btn-primary btn-block btn-lg">Create Account</button>
          </form>
          <div class="auth-footer">Already have an account? <a href="#/login">Sign in</a></div>
        </div>
      </div>
    `);
  },

  // ============================================
  // FORGOT PASSWORD
  // ============================================
  renderForgotPassword() {
    this.setPage(`
      <div class="auth-page">
        <div class="auth-card" style="max-width:400px">
          <h1>Reset Password</h1>
          <p class="auth-subtitle">Enter your email to receive a reset link</p>
          <form onsubmit="event.preventDefault();Toast.show('Password reset link sent!','success');setTimeout(()=>Router.navigate('/login'),2000)">
            <div class="form-group">
              <label>Email Address</label>
              <div class="input-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                <input type="email" placeholder="Enter your email" required>
              </div>
            </div>
            <button type="submit" class="btn btn-primary btn-block btn-lg">Send Reset Link</button>
          </form>
          <div class="auth-footer"><a href="#/login">Back to Login</a></div>
        </div>
      </div>
    `);
  }
};

/* ============================================
   GLOBAL HANDLERS
   ============================================ */
function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;

  Auth.login(email, password).then(result => {
    if (result.success) {
      Toast.show('Welcome back!', 'success');
      if (Auth.isFarmer()) Router.navigate('/farmer/dashboard');
      else if (Auth.isAdmin()) Router.navigate('/admin/dashboard');
      else Router.navigate('/buyer/dashboard');
    } else {
      const errEl = document.getElementById('loginError');
      errEl.textContent = result.error;
      errEl.style.display = 'block';
    }
  });
}

function handleDemoLogin(role) {
  const demoUsers = {
    farmer: 'aslam@farm.pk',
    buyer: 'ahmed@buyer.pk',
    admin: 'admin@pfdm.pk'
  };
  Auth.login(demoUsers[role], 'demo123').then(result => {
    if (result.success) {
      Toast.show(`Logged in as ${role}`, 'success');
      if (role === 'farmer') Router.navigate('/farmer/dashboard');
      else if (role === 'admin') Router.navigate('/admin/dashboard');
      else Router.navigate('/buyer/dashboard');
    }
  });
}

function handleRegister(e) {
  e.preventDefault();
  const role = document.getElementById('regRole').value;
  const password = document.getElementById('regPassword').value;
  const confirm = document.getElementById('regConfirm').value;

  if (password !== confirm) {
    const errEl = document.getElementById('regError');
    errEl.textContent = 'Passwords do not match';
    errEl.style.display = 'block';
    return;
  }

  Auth.register({
    name: document.getElementById('regName').value,
    email: document.getElementById('regEmail').value,
    password,
    role,
    phone: document.getElementById('regPhone').value,
    province: document.getElementById('regProvince').value,
    city: document.getElementById('regCity').value,
    farm_name: document.getElementById('regFarmName')?.value || '',
    farm_description: document.getElementById('regFarmDesc')?.value || '',
    company: document.getElementById('regCompany')?.value || '',
  }).then(result => {
    if (result.success) {
      Toast.show('Account created successfully!', 'success');
      if (role === 'farmer') Router.navigate('/farmer/dashboard');
      else Router.navigate('/buyer/dashboard');
    } else {
      const errEl = document.getElementById('regError');
      errEl.textContent = result.error;
      errEl.style.display = 'block';
    }
  });
}

function selectRole(role) {
  document.querySelectorAll('.role-option').forEach(el => el.classList.remove('selected'));
  event.currentTarget.classList.add('selected');
  document.getElementById('regRole').value = role;
  document.getElementById('farmerFields').style.display = role === 'farmer' ? 'block' : 'none';
  document.getElementById('buyerFields').style.display = role === 'buyer' ? 'block' : 'none';
}

/* ============================================
   HEADER FUNCTIONS
   ============================================ */
function toggleDarkMode() {
  const html = document.documentElement;
  const current = html.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  LocalDB.set('theme', next);
}

function toggleHeaderSearch() {
  document.getElementById('headerSearch').classList.toggle('open');
  if (document.getElementById('headerSearch').classList.contains('open')) {
    document.getElementById('headerSearchInput').focus();
  }
}

function handleHeaderSearch(e) {
  if (e.key === 'Enter') performHeaderSearch();
}

function performHeaderSearch() {
  const q = document.getElementById('headerSearchInput').value;
  Router.navigate('/marketplace?q=' + encodeURIComponent(q));
}

function toggleUserDropdown() {
  document.getElementById('userDropdown').classList.toggle('open');
}

function toggleMobileMenu() {
  const nav = document.getElementById('mainNav');
  const overlay = document.getElementById('mobileOverlay');
  const btn = document.getElementById('mobileMenuBtn');
  nav.classList.toggle('open');
  overlay.classList.toggle('open');
  btn.classList.toggle('open');
}

function toggleChatWidget() {
  Chat.renderWidget();
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
}

function openModal(html) {
  document.getElementById('modalContent').innerHTML = html;
  document.getElementById('modalOverlay').classList.add('open');
}

// Click outside to close dropdowns
document.addEventListener('click', (e) => {
  if (!e.target.closest('.user-menu')) {
    document.getElementById('userDropdown')?.classList.remove('open');
  }
  if (!e.target.closest('.notification-bell') && !e.target.closest('.notif-panel')) {
    document.getElementById('notifPanel')?.classList.remove('open');
  }
});

// Header scroll effect
window.addEventListener('scroll', () => {
  const header = document.getElementById('mainHeader');
  if (window.scrollY > 10) header.classList.add('scrolled');
  else header.classList.remove('scrolled');
});

/* ============================================
   APP INITIALIZATION
   ============================================ */
function initApp() {
  // Load theme
  const savedTheme = LocalDB.get('theme', 'light');
  document.documentElement.setAttribute('data-theme', savedTheme);

  // Seed demo data
  LocalDB.seedData();

  // Init Supabase
  DB.init();

  // Init auth
  Auth.init();

  // Init notifications
  Notifs.init();

  // Init chat
  Chat.init();

  // Register routes
  Router.register('/', () => Pages.renderHome());
  Router.register('/about', () => Pages.renderAbout());
  Router.register('/contact', () => Pages.renderContact());
  Router.register('/faq', () => Pages.renderFAQ());
  Router.register('/privacy', () => Pages.renderPrivacy());
  Router.register('/terms', () => Pages.renderTerms());
  Router.register('/login', () => Pages.renderLogin());
  Router.register('/register', () => Pages.renderRegister());
  Router.register('/register?role=farmer', () => Pages.renderRegister('farmer'));
  Router.register('/register?role=buyer', () => Pages.renderRegister('buyer'));
  Router.register('/forgot-password', () => Pages.renderForgotPassword());
  Router.register('/categories', () => Marketplace.renderCategories());
  Router.register('/marketplace', () => Marketplace.renderPage());
  Router.register('/product/:id', (params) => Marketplace.renderProductDetail(params.id));
  Router.register('/farmer/dashboard', () => FarmerDashboard.render());
  Router.register('/farmer/products', () => FarmerDashboard.renderProducts());
  Router.register('/farmer/add-product', () => FarmerDashboard.renderAddProduct());
  Router.register('/farmer/edit-product/:id', (params) => FarmerDashboard.renderEditProduct(params.id));
  Router.register('/farmer/inventory', () => FarmerDashboard.renderInventory());
  Router.register('/farmer/orders', () => FarmerDashboard.renderOrders());
  Router.register('/farmer/sales', () => FarmerDashboard.renderSales());
  Router.register('/farmer/reviews', () => FarmerDashboard.renderReviews());
  Router.register('/farmer/messages', () => FarmerDashboard.renderMessages());
  Router.register('/farmer/profile', () => FarmerDashboard.renderProfile());
  Router.register('/farmer/notifications', () => FarmerDashboard.renderNotifications());
  Router.register('/farmer/logistics', () => FarmerDashboard.renderLogistics());
  Router.register('/buyer/dashboard', () => BuyerDashboard.render());
  Router.register('/buyer/orders', () => BuyerDashboard.renderOrders());
  Router.register('/buyer/wishlist', () => BuyerDashboard.renderWishlist());
  Router.register('/buyer/messages', () => BuyerDashboard.renderMessages());
  Router.register('/buyer/reviews', () => BuyerDashboard.renderReviews());
  Router.register('/buyer/profile', () => BuyerDashboard.renderProfile());
  Router.register('/buyer/notifications', () => BuyerDashboard.renderNotifications());
  Router.register('/admin/dashboard', () => AdminDashboard.render());
  Router.register('/admin/users', () => AdminDashboard.renderUsers());
  Router.register('/admin/products', () => AdminDashboard.renderProducts());
  Router.register('/admin/orders', () => AdminDashboard.renderOrders());
  Router.register('/admin/reports', () => AdminDashboard.renderReports());
  Router.register('/admin/complaints', () => AdminDashboard.renderComplaints());
  Router.register('/admin/categories', () => AdminDashboard.renderCategories());
  Router.register('/admin/settings', () => AdminDashboard.renderSettings());

  // Generic dashboard redirects
  Router.register('/dashboard', () => {
    if (Auth.isFarmer()) Router.navigate('/farmer/dashboard');
    else if (Auth.isAdmin()) Router.navigate('/admin/dashboard');
    else Router.navigate('/buyer/dashboard');
  });
  Router.register('/dashboard/profile', () => {
    if (Auth.isFarmer()) Router.navigate('/farmer/profile');
    else Router.navigate('/buyer/profile');
  });
  Router.register('/dashboard/orders', () => {
    if (Auth.isFarmer()) Router.navigate('/farmer/orders');
    else Router.navigate('/buyer/orders');
  });
  Router.register('/dashboard/messages', () => {
    if (Auth.isFarmer()) Router.navigate('/farmer/messages');
    else Router.navigate('/buyer/messages');
  });

  // Detect current page from filename and set default hash route
  const pageMap = {
    'index.html': '/',
    'marketplace.html': '/marketplace',
    'categories.html': '/categories',
    'product.html': '/product',
    'login.html': '/login',
    'register.html': '/register',
    'about.html': '/about',
    'contact.html': '/contact',
    'faq.html': '/faq',
    'dashboard.html': '/dashboard',
    'privacy.html': '/privacy',
  };
  const filename = window.location.pathname.split('/').pop() || 'index.html';
  if (!window.location.hash && pageMap[filename]) {
    window.location.hash = '#' + pageMap[filename];
  }

  // Start router
  Router.init();

  // Update chat widget
  Chat.renderWidget();
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', initApp);

window.Router = Router;
window.Pages = Pages;
