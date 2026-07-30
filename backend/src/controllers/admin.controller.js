const { supabaseAdmin } = require('../config/supabase');

// ── GET /api/admin/products ───────────────────────────────────
const getAllProducts = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, category } = req.query;
    const from = (parseInt(page) - 1) * parseInt(limit);
    const to = from + parseInt(limit) - 1;

    let query = supabaseAdmin
      .from('products')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to);

    if (search) query = query.ilike('name', `%${search}%`);
    if (category) query = query.eq('category', category);

    const { data, error, count } = await query;
    if (error) throw error;

    res.json({
      success: true,
      data,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error('Admin getAllProducts error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch products' });
  }
};

// ── POST /api/admin/products ──────────────────────────────────
const createProduct = async (req, res) => {
  try {
    const { name, description, price, stock, image_url, category } = req.body;

    if (!name || price === undefined || stock === undefined) {
      return res.status(400).json({
        success: false,
        message: 'name, price, and stock are required',
      });
    }

    const { data, error } = await supabaseAdmin
      .from('products')
      .insert({ name, description, price: parseFloat(price), stock: parseInt(stock), image_url, category })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({ success: true, message: 'Product created', data });
  } catch (error) {
    console.error('Admin createProduct error:', error);
    res.status(500).json({ success: false, message: 'Failed to create product' });
  }
};

// ── PUT /api/admin/products/:id ───────────────────────────────
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Remove non-updatable fields
    delete updates.id;
    delete updates.created_at;

    if (updates.price !== undefined) updates.price = parseFloat(updates.price);
    if (updates.stock !== undefined) updates.stock = parseInt(updates.stock);

    const { data, error } = await supabaseAdmin
      .from('products')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error || !data) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.json({ success: true, message: 'Product updated', data });
  } catch (error) {
    console.error('Admin updateProduct error:', error);
    res.status(500).json({ success: false, message: 'Failed to update product' });
  }
};

// ── DELETE /api/admin/products/:id ───────────────────────────
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    // Soft delete (set is_active = false)
    const { error } = await supabaseAdmin
      .from('products')
      .update({ is_active: false })
      .eq('id', id);

    if (error) throw error;

    res.json({ success: true, message: 'Product deactivated successfully' });
  } catch (error) {
    console.error('Admin deleteProduct error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete product' });
  }
};

// ── GET /api/admin/orders ─────────────────────────────────────
const getAllOrders = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const from = (parseInt(page) - 1) * parseInt(limit);
    const to = from + parseInt(limit) - 1;

    let query = supabaseAdmin
      .from('orders')
      .select(`
        *,
        user_profiles (full_name, phone),
        order_items (quantity, price, product_name),
        transactions (payment_status, payment_method, paid_at)
      `, { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to);

    if (status) query = query.eq('status', status);

    const { data, error, count } = await query;
    if (error) throw error;

    res.json({
      success: true,
      data,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error('Admin getAllOrders error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch orders' });
  }
};

// ── GET /api/admin/dashboard ──────────────────────────────────
const getDashboardStats = async (req, res) => {
  try {
    const [productsRes, ordersRes, revenueRes, usersRes] = await Promise.all([
      supabaseAdmin.from('products').select('id', { count: 'exact', head: true }).eq('is_active', true),
      supabaseAdmin.from('orders').select('id', { count: 'exact', head: true }),
      supabaseAdmin.from('orders').select('total_amount').eq('status', 'paid'),
      supabaseAdmin.from('user_profiles').select('id', { count: 'exact', head: true }),
    ]);

    const totalRevenue = (revenueRes.data || []).reduce((sum, o) => sum + parseFloat(o.total_amount), 0);

    // Recent orders
    const { data: recentOrders } = await supabaseAdmin
      .from('orders')
      .select(`
        id, total_amount, status, created_at,
        user_profiles (full_name)
      `)
      .order('created_at', { ascending: false })
      .limit(5);

    // Low stock products
    const { data: lowStockProducts } = await supabaseAdmin
      .from('products')
      .select('id, name, stock, category')
      .eq('is_active', true)
      .lte('stock', 10)
      .order('stock', { ascending: true })
      .limit(5);

    res.json({
      success: true,
      data: {
        stats: {
          totalProducts: productsRes.count || 0,
          totalOrders: ordersRes.count || 0,
          totalRevenue,
          totalUsers: usersRes.count || 0,
        },
        recentOrders: recentOrders || [],
        lowStockProducts: lowStockProducts || [],
      },
    });
  } catch (error) {
    console.error('Admin getDashboardStats error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch dashboard stats' });
  }
};

module.exports = { getAllProducts, createProduct, updateProduct, deleteProduct, getAllOrders, getDashboardStats };
