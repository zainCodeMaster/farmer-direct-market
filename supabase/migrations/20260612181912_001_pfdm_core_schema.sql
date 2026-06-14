/*
# Pakistan Farmer Direct Market - Core Schema

1. New Tables
- `profiles` - User profiles extending auth.users with role, farm info, contact details
- `products` - Agricultural products listed by farmers with pricing, inventory, and category info
- `orders` - Orders placed by buyers with status tracking and delivery info
- `reviews` - Product and farmer reviews by verified buyers
- `messages` - Real-time chat messages between farmers and buyers
- `notifications` - In-app notifications for order updates, messages, system alerts
- `wishlist` - Buyer wishlist entries linking to products
- `complaints` - User complaints and dispute resolution tracking

2. Security
- RLS enabled on ALL tables
- Owner-scoped policies: users can only CRUD their own data
- Farmers can only manage their own products, orders, inventory
- Buyers can only manage their own orders, wishlist, reviews
- Admin role checked via profiles table for admin actions
- Messages: both sender and recipient can view conversation
- Notifications: only the target user can read/update

3. Important Notes
- `profiles.user_id` defaults to auth.uid() so inserts work without passing user_id
- `products.farmer_id` defaults to auth.uid() for farmer product creation
- `orders.buyer_id` defaults to auth.uid() for buyer order creation
- All timestamps use timestamptz with DEFAULT now()
- UUID primary keys via gen_random_uuid()
- Foreign keys reference auth.users(id) with ON DELETE CASCADE where appropriate
*/

-- Profiles table (extends auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  name text NOT NULL,
  email text NOT NULL,
  phone text DEFAULT '',
  role text NOT NULL DEFAULT 'buyer' CHECK (role IN ('farmer', 'buyer', 'admin')),
  province text DEFAULT '',
  city text DEFAULT '',
  avatar_url text DEFAULT '',
  verified boolean NOT NULL DEFAULT false,
  suspended boolean NOT NULL DEFAULT false,
  -- Farmer-specific fields
  farm_name text DEFAULT '',
  farm_description text DEFAULT '',
  total_sales integer NOT NULL DEFAULT 0,
  rating numeric(3,2) NOT NULL DEFAULT 0,
  -- Buyer-specific fields
  company text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Admin can see all profiles
DROP POLICY IF EXISTS "admin_read_all_profiles" ON profiles;
CREATE POLICY "admin_read_all_profiles" ON profiles FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'admin')
  );

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  category text NOT NULL,
  description text NOT NULL DEFAULT '',
  price numeric(10,2) NOT NULL DEFAULT 0,
  unit text NOT NULL DEFAULT 'per kg',
  quantity integer NOT NULL DEFAULT 0,
  min_order integer NOT NULL DEFAULT 1,
  images text[] NOT NULL DEFAULT '{}',
  harvest_date date DEFAULT CURRENT_DATE,
  delivery_options text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  is_organic boolean NOT NULL DEFAULT false,
  is_fresh boolean NOT NULL DEFAULT true,
  province text DEFAULT '',
  city text DEFAULT '',
  rating numeric(3,2) NOT NULL DEFAULT 0,
  review_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Farmers can CRUD their own products
DROP POLICY IF EXISTS "farmer_select_own_products" ON products;
CREATE POLICY "farmer_select_own_products" ON products FOR SELECT
  TO authenticated USING (auth.uid() = farmer_id);

DROP POLICY IF EXISTS "farmer_insert_own_products" ON products;
CREATE POLICY "farmer_insert_own_products" ON products FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = farmer_id);

DROP POLICY IF EXISTS "farmer_update_own_products" ON products;
CREATE POLICY "farmer_update_own_products" ON products FOR UPDATE
  TO authenticated USING (auth.uid() = farmer_id) WITH CHECK (auth.uid() = farmer_id);

DROP POLICY IF EXISTS "farmer_delete_own_products" ON products;
CREATE POLICY "farmer_delete_own_products" ON products FOR DELETE
  TO authenticated USING (auth.uid() = farmer_id);

-- Anyone can view approved products
DROP POLICY IF EXISTS "anyone_view_approved_products" ON products;
CREATE POLICY "anyone_view_approved_products" ON products FOR SELECT
  TO authenticated USING (status = 'approved');

-- Admin can see all products
DROP POLICY IF EXISTS "admin_all_products" ON products;
CREATE POLICY "admin_all_products" ON products FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'admin')
  );

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  farmer_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  product_name text NOT NULL DEFAULT '',
  quantity integer NOT NULL DEFAULT 0,
  unit_price numeric(10,2) NOT NULL DEFAULT 0,
  total numeric(10,2) NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'processing', 'shipped', 'delivered', 'cancelled')),
  delivery_address text DEFAULT '',
  delivery_method text DEFAULT '',
  notes text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Buyers can see their own orders
DROP POLICY IF EXISTS "buyer_select_own_orders" ON orders;
CREATE POLICY "buyer_select_own_orders" ON orders FOR SELECT
  TO authenticated USING (auth.uid() = buyer_id);

-- Farmers can see orders for their products
DROP POLICY IF EXISTS "farmer_select_own_orders" ON orders;
CREATE POLICY "farmer_select_own_orders" ON orders FOR SELECT
  TO authenticated USING (auth.uid() = farmer_id);

-- Buyers can insert orders
DROP POLICY IF EXISTS "buyer_insert_orders" ON orders;
CREATE POLICY "buyer_insert_orders" ON orders FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = buyer_id);

-- Farmers can update order status
DROP POLICY IF EXISTS "farmer_update_orders" ON orders;
CREATE POLICY "farmer_update_orders" ON orders FOR UPDATE
  TO authenticated USING (auth.uid() = farmer_id) WITH CHECK (auth.uid() = farmer_id);

-- Buyers can cancel their pending orders
DROP POLICY IF EXISTS "buyer_cancel_orders" ON orders;
CREATE POLICY "buyer_cancel_orders" ON orders FOR UPDATE
  TO authenticated USING (auth.uid() = buyer_id AND status = 'pending') WITH CHECK (auth.uid() = buyer_id);

-- Admin can see all orders
DROP POLICY IF EXISTS "admin_all_orders" ON orders;
CREATE POLICY "admin_all_orders" ON orders FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'admin')
  );

-- Reviews table
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  farmer_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  buyer_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  buyer_name text NOT NULL DEFAULT '',
  rating integer NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  comment text NOT NULL DEFAULT '',
  verified boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

-- Anyone can view reviews
DROP POLICY IF EXISTS "anyone_view_reviews" ON reviews;
CREATE POLICY "anyone_view_reviews" ON reviews FOR SELECT
  TO authenticated USING (true);

-- Buyers can insert their own reviews
DROP POLICY IF EXISTS "buyer_insert_reviews" ON reviews;
CREATE POLICY "buyer_insert_reviews" ON reviews FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = buyer_id);

-- Farmers can view reviews for their products
DROP POLICY IF EXISTS "farmer_view_own_reviews" ON reviews;
CREATE POLICY "farmer_view_own_reviews" ON reviews FOR SELECT
  TO authenticated USING (auth.uid() = farmer_id);

-- Messages table
CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  from_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  to_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  from_name text NOT NULL DEFAULT '',
  to_name text NOT NULL DEFAULT '',
  content text NOT NULL DEFAULT '',
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Users can see messages they sent or received
DROP POLICY IF EXISTS "user_view_own_messages" ON messages;
CREATE POLICY "user_view_own_messages" ON messages FOR SELECT
  TO authenticated USING (auth.uid() = from_id OR auth.uid() = to_id);

-- Users can send messages
DROP POLICY IF EXISTS "user_send_messages" ON messages;
CREATE POLICY "user_send_messages" ON messages FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = from_id);

-- Users can mark messages as read (only their received messages)
DROP POLICY IF EXISTS "user_update_received_messages" ON messages;
CREATE POLICY "user_update_received_messages" ON messages FOR UPDATE
  TO authenticated USING (auth.uid() = to_id) WITH CHECK (auth.uid() = to_id);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL DEFAULT 'system' CHECK (type IN ('order', 'message', 'system', 'product')),
  title text NOT NULL DEFAULT '',
  message text NOT NULL DEFAULT '',
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "user_select_own_notifications" ON notifications;
CREATE POLICY "user_select_own_notifications" ON notifications FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_insert_own_notifications" ON notifications;
CREATE POLICY "user_insert_own_notifications" ON notifications FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_update_own_notifications" ON notifications;
CREATE POLICY "user_update_own_notifications" ON notifications FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Wishlist table
CREATE TABLE IF NOT EXISTS wishlist (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(buyer_id, product_id)
);

ALTER TABLE wishlist ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "buyer_select_own_wishlist" ON wishlist;
CREATE POLICY "buyer_select_own_wishlist" ON wishlist FOR SELECT
  TO authenticated USING (auth.uid() = buyer_id);

DROP POLICY IF EXISTS "buyer_insert_own_wishlist" ON wishlist;
CREATE POLICY "buyer_insert_own_wishlist" ON wishlist FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = buyer_id);

DROP POLICY IF EXISTS "buyer_delete_own_wishlist" ON wishlist;
CREATE POLICY "buyer_delete_own_wishlist" ON wishlist FOR DELETE
  TO authenticated USING (auth.uid() = buyer_id);

-- Complaints table
CREATE TABLE IF NOT EXISTS complaints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  user_name text NOT NULL DEFAULT '',
  type text NOT NULL DEFAULT 'product' CHECK (type IN ('product', 'payment', 'delivery', 'other')),
  subject text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;

-- Users can view their own complaints
DROP POLICY IF EXISTS "user_select_own_complaints" ON complaints;
CREATE POLICY "user_select_own_complaints" ON complaints FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

-- Users can create complaints
DROP POLICY IF EXISTS "user_insert_complaints" ON complaints;
CREATE POLICY "user_insert_complaints" ON complaints FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

-- Admin can see and update all complaints
DROP POLICY IF EXISTS "admin_all_complaints" ON complaints;
CREATE POLICY "admin_all_complaints" ON complaints FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'admin')
  );

DROP POLICY IF EXISTS "admin_update_complaints" ON complaints;
CREATE POLICY "admin_update_complaints" ON complaints FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'admin')
  );

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_products_farmer ON products(farmer_id);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);
CREATE INDEX IF NOT EXISTS idx_products_province_city ON products(province, city);
CREATE INDEX IF NOT EXISTS idx_orders_buyer ON orders(buyer_id);
CREATE INDEX IF NOT EXISTS idx_orders_farmer ON orders(farmer_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_reviews_product ON reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_reviews_farmer ON reviews(farmer_id);
CREATE INDEX IF NOT EXISTS idx_messages_from ON messages(from_id);
CREATE INDEX IF NOT EXISTS idx_messages_to ON messages(to_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read);
CREATE INDEX IF NOT EXISTS idx_wishlist_buyer ON wishlist(buyer_id);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
