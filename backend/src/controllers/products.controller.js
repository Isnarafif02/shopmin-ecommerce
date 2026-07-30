const { supabaseAdmin } = require('../config/supabase');

// ── GET /api/products ─────────────────────────────────────────
const getProducts = async (req, res) => {
  try {
    const {
      category,
      search,
      min_price,
      max_price,
      page = 1,
      limit = 12,
      sort = 'created_at',
      order = 'desc',
    } = req.query;

    const from = (parseInt(page) - 1) * parseInt(limit);
    const to = from + parseInt(limit) - 1;

    let query = supabaseAdmin
      .from('products')
      .select('*', { count: 'exact' })
      .eq('is_active', true)
      .order(sort, { ascending: order === 'asc' })
      .range(from, to);

    if (category) query = query.eq('category', category);
    if (search) query = query.ilike('name', `%${search}%`);
    if (min_price) query = query.gte('price', parseFloat(min_price));
    if (max_price) query = query.lte('price', parseFloat(max_price));

    const { data: products, error, count } = await query;

    if (error) throw error;

    res.json({
      success: true,
      data: products,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error('getProducts error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch products' });
  }
};

// ── GET /api/products/:id ─────────────────────────────────────
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: product, error } = await supabaseAdmin
      .from('products')
      .select('*')
      .eq('id', id)
      .eq('is_active', true)
      .single();

    if (error || !product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.json({ success: true, data: product });
  } catch (error) {
    console.error('getProductById error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch product' });
  }
};

// ── GET /api/products/categories ─────────────────────────────
const getCategories = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('products')
      .select('category')
      .eq('is_active', true)
      .not('category', 'is', null);

    if (error) throw error;

    const categories = [...new Set(data.map(p => p.category))].sort();
    res.json({ success: true, data: categories });
  } catch (error) {
    console.error('getCategories error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch categories' });
  }
};

module.exports = { getProducts, getProductById, getCategories };
