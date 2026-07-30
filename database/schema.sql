-- ============================================================
-- E-Commerce Database Schema for Supabase (PostgreSQL)
-- Run this in Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- TABLE: products
-- ============================================================
CREATE TABLE IF NOT EXISTS public.products (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(12, 2) NOT NULL CHECK (price >= 0),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  image_url TEXT,
  category VARCHAR(100),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE: orders
-- ============================================================
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  total_amount DECIMAL(12, 2) NOT NULL CHECK (total_amount >= 0),
  status VARCHAR(50) DEFAULT 'pending' CHECK (
    status IN ('pending', 'waiting_payment', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'failed')
  ),
  midtrans_order_id VARCHAR(255) UNIQUE,
  shipping_address JSONB,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE: order_items
-- ============================================================
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  price DECIMAL(12, 2) NOT NULL CHECK (price >= 0),
  product_name VARCHAR(255) NOT NULL,
  product_image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE: transactions
-- ============================================================
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  order_id UUID NOT NULL UNIQUE REFERENCES public.orders(id) ON DELETE CASCADE,
  midtrans_transaction_id VARCHAR(255),
  payment_status VARCHAR(100) DEFAULT 'pending',
  payment_method VARCHAR(100),
  payment_type VARCHAR(100),
  gross_amount DECIMAL(12, 2),
  fraud_status VARCHAR(50),
  paid_at TIMESTAMPTZ,
  expiry_time TIMESTAMPTZ,
  raw_notification JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE: user_profiles (extends auth.users)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name VARCHAR(255),
  phone VARCHAR(50),
  address TEXT,
  avatar_url TEXT,
  role VARCHAR(20) DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================

-- Auto-create user_profile on new user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    'customer'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER set_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER set_transactions_updated_at
  BEFORE UPDATE ON public.transactions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER set_user_profiles_updated_at
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

-- PRODUCTS: Anyone can read, only admins can write
CREATE POLICY "products_select_all" ON public.products
  FOR SELECT USING (true);

CREATE POLICY "products_insert_admin" ON public.products
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "products_update_admin" ON public.products
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "products_delete_admin" ON public.products
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ORDERS: Users can only see their own orders
CREATE POLICY "orders_select_own" ON public.orders
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "orders_insert_own" ON public.orders
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "orders_update_own" ON public.orders
  FOR UPDATE USING (auth.uid() = user_id);

-- ORDER_ITEMS: Users can see items of their own orders
CREATE POLICY "order_items_select_own" ON public.order_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.orders
      WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid()
    )
  );

CREATE POLICY "order_items_insert_own" ON public.order_items
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.orders
      WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid()
    )
  );

-- TRANSACTIONS: Users can see transactions for their own orders
CREATE POLICY "transactions_select_own" ON public.transactions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.orders
      WHERE orders.id = transactions.order_id AND orders.user_id = auth.uid()
    )
  );

-- USER_PROFILES: Users can read and update their own profile
CREATE POLICY "user_profiles_select_own" ON public.user_profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "user_profiles_update_own" ON public.user_profiles
  FOR UPDATE USING (auth.uid() = id);

-- Admins can see all profiles
CREATE POLICY "user_profiles_admin_select" ON public.user_profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles AS up
      WHERE up.id = auth.uid() AND up.role = 'admin'
    )
  );

-- ============================================================
-- INDEXES for performance
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_midtrans_order_id ON public.orders(midtrans_order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON public.order_items(product_id);
CREATE INDEX IF NOT EXISTS idx_transactions_order_id ON public.transactions(order_id);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_products_is_active ON public.products(is_active);

-- ============================================================
-- SEED DATA: Sample Products
-- ============================================================
-- ============================================================
-- SEED DATA: Sample Products
-- ============================================================
INSERT INTO public.products (name, description, price, stock, image_url, category) VALUES
(
  'Kemeja Linen Putih Minimalis',
  'Kemeja linen premium dengan potongan slim fit. Bahan breathable cocok untuk aktivitas sehari-hari maupun formal.',
  285000,
  50,
  'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800',
  'Fashion'
),
(
  'Celana Chino Slim Fit Beige',
  'Celana chino berbahan cotton stretch premium dengan warna earth tone yang timeless.',
  320000,
  35,
  'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=800',
  'Fashion'
),
(
  'Sneakers Urban Putih Minimalis',
  'Sneakers dengan desain bersih dan minimalis. Sol karet anti-slip, cocok untuk casual dan semi-formal.',
  459000,
  25,
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800',
  'Fashion'
),
(
  'Smartwatch Sport Series 8',
  'Smartwatch kebugaran dengan monitor detak jantung, SpO2, pelacak tidur, dan layar AMOLED 1.8 inchi.',
  899000,
  20,
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800',
  'Gadget'
),
(
  'Earphones TWS Wireless Noise Cancelling',
  'TWS earphones dengan active noise cancellation, battery life 24 jam dengan case. Bluetooth 5.3.',
  649000,
  40,
  'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800',
  'Elektronik'
),
(
  'Power Bank Fast Charge 20000mAh',
  'Power bank kapasitas besar dengan pengisian cepat 65W. Mendukung USB-C PD dan Quick Charge 3.0.',
  425000,
  45,
  'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=800',
  'Elektronik'
),
(
  'Tas Canvas Tote Bag Eco',
  'Tas tote bag kanvas tebal dengan kapasitas besar. Terdapat kantong dalam dan ritsleting.',
  185000,
  60,
  'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800',
  'Aksesoris'
),
(
  'Kacamata Baca Anti-Bluelight',
  'Kacamata anti-cahaya biru untuk melindungi mata dari paparan layar digital. Frame acetate ringan.',
  245000,
  30,
  'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?w=800',
  'Aksesoris'
),
(
  'Sepatu Lari Ultralight Running Shoes',
  'Sepatu olahraga lari dengan bantalan empuk dan breathable mesh. Ringan untuk marathon atau gym.',
  529000,
  30,
  'https://images.unsplash.com/photo-1511556532299-8f662fc26c06?w=800',
  'Olahraga'
),
(
  'Matras Yoga Non-Slip Eco Rubber',
  'Matras yoga tebal 6mm dengan grip ekstra anti-selip. Bahan ramah lingkungan dan bebas bau.',
  215000,
  40,
  'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800',
  'Olahraga'
),
(
  'Mug Keramik Minimalis 350ml',
  'Mug keramik dengan desain simpel dan elegan. Food-grade, microwave & dishwasher safe.',
  75000,
  80,
  'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=800',
  'Home Living'
),
(
  'Diffuser Aromaterapi Ultrasonic 500ml',
  'Diffuser ruangan dengan lampu LED 7 warna dan timer otomatis. Keharuman tahan hingga 12 jam.',
  299000,
  25,
  'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=800',
  'Home Living'
);

-- ============================================================
-- HELPER: Create first admin user (run after registering via frontend)
-- Replace 'your-user-uuid' with actual UUID from auth.users
-- ============================================================
-- UPDATE public.user_profiles SET role = 'admin' WHERE id = 'your-user-uuid';
