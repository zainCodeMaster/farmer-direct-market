/* ============================================
   AUTH MODULE - PFDM
   ============================================ */

const Auth = {
  currentUser: null,

  init() {
    const saved = LocalDB.get('currentUser');
    if (saved) {
      this.currentUser = saved;
      this.updateUI();
    }

    DB.onAuthChange((event, session) => {
      if (session?.user) {
        this.currentUser = {
          id: session.user.id,
          email: session.user.email,
          name: session.user.user_metadata?.name || session.user.email,
          role: session.user.user_metadata?.role || 'buyer',
        };
        LocalDB.set('currentUser', this.currentUser);
        this.updateUI();
      } else if (event === 'SIGNED_OUT') {
        this.currentUser = null;
        LocalDB.remove('currentUser');
        this.updateUI();
      }
    });
  },

  async login(email, password) {
    // Try Supabase first
    if (DB.client) {
      const { data, error } = await DB.signIn(email, password);
      if (!error && data.user) {
        this.currentUser = {
          id: data.user.id,
          email: data.user.email,
          name: data.user.user_metadata?.name || data.user.email,
          role: data.user.user_metadata?.role || 'buyer',
        };
        LocalDB.set('currentUser', this.currentUser);
        this.updateUI();
        return { success: true };
      }
    }

    // Fallback to local auth
    const users = LocalDB.getAll('users');
    const user = users.find(u => u.email === email);
    if (user) {
      this.currentUser = user;
      LocalDB.set('currentUser', user);
      this.updateUI();
      return { success: true };
    }
    return { success: false, error: 'Invalid email or password' };
  },

  async register(data) {
    const { name, email, password, role } = data;

    // Try Supabase
    if (DB.client) {
      const { data: authData, error } = await DB.signUp(email, password, {
        name,
        role,
        phone: data.phone || '',
        province: data.province || '',
        city: data.city || '',
      });
      if (!error) {
        this.currentUser = {
          id: authData.user.id,
          email,
          name,
          role,
        };
        LocalDB.set('currentUser', this.currentUser);
        this.updateUI();
        return { success: true };
      }
    }

    // Fallback local
    const users = LocalDB.getAll('users');
    if (users.find(u => u.email === email)) {
      return { success: false, error: 'Email already registered' };
    }

    const newUser = {
      id: Utils.id(),
      name,
      email,
      role,
      phone: data.phone || '',
      province: data.province || '',
      city: data.city || '',
      verified: false,
      avatar: null,
      rating: 0,
      ...(role === 'farmer' ? {
        farm_name: data.farm_name || '',
        farm_description: data.farm_description || '',
        total_sales: 0,
      } : {
        company: data.company || '',
      }),
      joined: new Date().toISOString().split('T')[0],
    };

    LocalDB.addItem('users', newUser);
    this.currentUser = newUser;
    LocalDB.set('currentUser', newUser);
    this.updateUI();
    return { success: true };
  },

  async logout() {
    await DB.signOut();
    this.currentUser = null;
    LocalDB.remove('currentUser');
    this.updateUI();
    Router.navigate('/');
  },

  isLoggedIn() {
    return !!this.currentUser;
  },

  isFarmer() {
    return this.currentUser?.role === 'farmer';
  },

  isBuyer() {
    return this.currentUser?.role === 'buyer';
  },

  isAdmin() {
    return this.currentUser?.role === 'admin';
  },

  requireAuth(roles = []) {
    if (!this.isLoggedIn()) {
      Router.navigate('/login');
      return false;
    }
    if (roles.length && !roles.includes(this.currentUser.role)) {
      Router.navigate('/');
      return false;
    }
    return true;
  },

  updateUI() {
    const authBtns = document.getElementById('authButtons');
    const userMenu = document.getElementById('userMenu');
    const userAvatar = document.getElementById('userAvatar');
    const dropdownName = document.getElementById('dropdownName');
    const dropdownRole = document.getElementById('dropdownRole');
    const dashboardLink = document.getElementById('dashboardLink');

    if (this.currentUser) {
      authBtns.style.display = 'none';
      userMenu.style.display = 'block';
      userAvatar.textContent = Utils.initials(this.currentUser.name);
      dropdownName.textContent = this.currentUser.name;
      dropdownRole.textContent = this.currentUser.role.charAt(0).toUpperCase() + this.currentUser.role.slice(1);

      if (this.isFarmer()) dashboardLink.href = '#/farmer/dashboard';
      else if (this.isAdmin()) dashboardLink.href = '#/admin/dashboard';
      else dashboardLink.href = '#/buyer/dashboard';
    } else {
      authBtns.style.display = 'flex';
      userMenu.style.display = 'none';
    }
  }
};

window.Auth = Auth;
window.logout = () => Auth.logout();
