const { supabaseAdmin } = require('../config/supabase');

// ── GET /api/orders/history ───────────────────────────────────
const getOrderHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;

    const from = (parseInt(page) - 1) * parseInt(limit);
    const to = from + parseInt(limit) - 1;

    const { data: orders, error, count } = await supabaseAdmin
      .from('orders')
      .select(`
        *,
        order_items (
          id,
          quantity,
          price,
          product_name,
          product_image_url,
          product_id
        ),
        transactions (
          payment_status,
          payment_method,
          paid_at
        )
      `, { count: 'exact' })
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) throw error;

    res.json({
      success: true,
      data: orders,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error('getOrderHistory error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch order history' });
  }
};

// ── GET /api/orders/:id ───────────────────────────────────────
const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const { data: order, error } = await supabaseAdmin
      .from('orders')
      .select(`
        *,
        order_items (
          id,
          quantity,
          price,
          product_name,
          product_image_url,
          product_id,
          products (name, image_url, price)
        ),
        transactions (*)
      `)
      .eq('id', id)
      .eq('user_id', userId)
      .single();

    if (error || !order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    res.json({ success: true, data: order });
  } catch (error) {
    console.error('getOrderById error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch order' });
  }
};

// ── POST /api/orders ──────────────────────────────────────────
const createOrder = async (req, res) => {
  try {
    const userId = req.user.id;
    const { items, shipping_address, notes } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Order items are required' });
    }

    // Validate and fetch product prices from DB (never trust frontend prices)
    const productIds = items.map(item => item.product_id);
    const { data: products, error: productError } = await supabaseAdmin
      .from('products')
      .select('id, name, price, stock, image_url, is_active')
      .in('id', productIds);

    if (productError) throw productError;

    // Validate each item
    const orderItems = [];
    let totalAmount = 0;

    for (const item of items) {
      const product = products.find(p => p.id === item.product_id);

      if (!product) {
        return res.status(400).json({
          success: false,
          message: `Product ${item.product_id} not found`,
        });
      }
      if (!product.is_active) {
        return res.status(400).json({
          success: false,
          message: `Product "${product.name}" is no longer available`,
        });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for "${product.name}". Available: ${product.stock}`,
        });
      }

      const subtotal = product.price * item.quantity;
      totalAmount += subtotal;

      orderItems.push({
        product_id: product.id,
        quantity: item.quantity,
        price: product.price,
        product_name: product.name,
        product_image_url: product.image_url,
      });
    }

    // Create order
    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .insert({
        user_id: userId,
        total_amount: totalAmount,
        status: 'pending',
        shipping_address: shipping_address || null,
        notes: notes || null,
      })
      .select()
      .single();

    if (orderError) throw orderError;

    // Create order items
    const { error: itemsError } = await supabaseAdmin
      .from('order_items')
      .insert(orderItems.map(item => ({ ...item, order_id: order.id })));

    if (itemsError) throw itemsError;

    // Reduce stock
    for (const item of items) {
      const product = products.find(p => p.id === item.product_id);
      await supabaseAdmin
        .from('products')
        .update({ stock: product.stock - item.quantity })
        .eq('id', item.product_id);
    }

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: { ...order, order_items: orderItems },
    });
  } catch (error) {
    console.error('createOrder error:', error);
    res.status(500).json({ success: false, message: 'Failed to create order' });
  }
};

module.exports = { getOrderHistory, getOrderById, createOrder };
