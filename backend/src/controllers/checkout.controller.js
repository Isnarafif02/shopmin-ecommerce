const { supabaseAdmin } = require('../config/supabase');
const { snap } = require('../config/midtrans');

// ── POST /api/checkout ────────────────────────────────────────
const createSnapToken = async (req, res) => {
  try {
    const { order_id } = req.body;
    const userId = req.user.id;

    if (!order_id) {
      return res.status(400).json({ success: false, message: 'order_id is required' });
    }

    // Fetch order with items
    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .select(`
        *,
        order_items (
          quantity,
          price,
          product_name,
          product_id
        )
      `)
      .eq('id', order_id)
      .eq('user_id', userId)
      .single();

    if (orderError || !order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (!['pending', 'waiting_payment'].includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot process payment for order with status: ${order.status}`,
      });
    }

    // Fetch user profile
    const { data: profile } = await supabaseAdmin
      .from('user_profiles')
      .select('full_name, phone')
      .eq('id', userId)
      .single();

    const { data: userAuth } = await supabaseAdmin.auth.admin.getUserById(userId);

    // Generate unique Midtrans order ID (prevent duplicate)
    const midtransOrderId = `ORDER-${order.id.split('-')[0].toUpperCase()}-${Date.now()}`;

    // Build Midtrans transaction parameter
    const parameter = {
      transaction_details: {
        order_id: midtransOrderId,
        gross_amount: Math.round(order.total_amount),
      },
      item_details: order.order_items.map(item => ({
        id: item.product_id,
        price: Math.round(item.price),
        quantity: item.quantity,
        name: item.product_name.substring(0, 50),
      })),
      customer_details: {
        first_name: profile?.full_name || userAuth?.user?.email?.split('@')[0] || 'Customer',
        email: userAuth?.user?.email || '',
        phone: profile?.phone || '',
      },
      callbacks: {
        finish: `${process.env.FRONTEND_URL}/orders/${order.id}?payment=finish`,
        error: `${process.env.FRONTEND_URL}/orders/${order.id}?payment=error`,
        pending: `${process.env.FRONTEND_URL}/orders/${order.id}?payment=pending`,
      },
    };

    // Create Snap token
    const snapResponse = await snap.createTransaction(parameter);

    // Update order with midtrans_order_id and status
    await supabaseAdmin
      .from('orders')
      .update({
        midtrans_order_id: midtransOrderId,
        status: 'waiting_payment',
      })
      .eq('id', order.id);

    // Create initial transaction record
    await supabaseAdmin
      .from('transactions')
      .upsert({
        order_id: order.id,
        payment_status: 'pending',
      }, { onConflict: 'order_id' });

    res.json({
      success: true,
      data: {
        snap_token: snapResponse.token,
        snap_redirect_url: snapResponse.redirect_url,
        order_id: order.id,
        midtrans_order_id: midtransOrderId,
        total_amount: order.total_amount,
      },
    });
  } catch (error) {
    console.error('createSnapToken error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create payment token',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

module.exports = { createSnapToken };
