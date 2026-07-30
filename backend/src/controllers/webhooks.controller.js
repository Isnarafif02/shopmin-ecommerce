const crypto = require('crypto');
const { supabaseAdmin } = require('../config/supabase');

// Map Midtrans transaction_status to our order status
const mapPaymentStatus = (transactionStatus, fraudStatus) => {
  if (transactionStatus === 'capture') {
    return fraudStatus === 'challenge' ? 'processing' : 'paid';
  }
  if (transactionStatus === 'settlement') return 'paid';
  if (['cancel', 'deny', 'expire'].includes(transactionStatus)) return 'failed';
  if (transactionStatus === 'pending') return 'waiting_payment';
  return 'pending';
};

// ── POST /api/webhooks/midtrans ───────────────────────────────
const handleMidtransNotification = async (req, res) => {
  try {
    // Parse body (it arrives as Buffer due to express.raw)
    const rawBody = req.body instanceof Buffer ? req.body.toString() : JSON.stringify(req.body);
    let notification;

    try {
      notification = JSON.parse(rawBody);
    } catch {
      return res.status(400).json({ success: false, message: 'Invalid JSON body' });
    }

    const {
      order_id: midtransOrderId,
      transaction_status: transactionStatus,
      fraud_status: fraudStatus,
      transaction_id: midtransTransactionId,
      payment_type: paymentType,
      gross_amount: grossAmount,
      signature_key: signatureKey,
      status_code: statusCode,
      transaction_time: transactionTime,
      expiry_time: expiryTime,
    } = notification;

    // ── Verify Signature ───────────────────────────────────────
    const serverKey = process.env.MIDTRANS_SERVER_KEY;
    const expectedSignature = crypto
      .createHash('sha512')
      .update(`${midtransOrderId}${statusCode}${grossAmount}${serverKey}`)
      .digest('hex');

    if (signatureKey !== expectedSignature) {
      console.warn('⚠️  Invalid Midtrans signature for order:', midtransOrderId);
      return res.status(403).json({ success: false, message: 'Invalid signature' });
    }

    // ── Find order by midtrans_order_id ───────────────────────
    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .select('id, status')
      .eq('midtrans_order_id', midtransOrderId)
      .single();

    if (orderError || !order) {
      console.error('Order not found for midtrans_order_id:', midtransOrderId);
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const newOrderStatus = mapPaymentStatus(transactionStatus, fraudStatus);

    // ── Update order status ────────────────────────────────────
    const { error: updateOrderError } = await supabaseAdmin
      .from('orders')
      .update({ status: newOrderStatus })
      .eq('id', order.id);

    if (updateOrderError) throw updateOrderError;

    // ── Upsert transaction record ──────────────────────────────
    const transactionPayload = {
      order_id: order.id,
      midtrans_transaction_id: midtransTransactionId,
      payment_status: transactionStatus,
      payment_method: paymentType,
      payment_type: paymentType,
      gross_amount: parseFloat(grossAmount),
      fraud_status: fraudStatus || null,
      paid_at: ['settlement', 'capture'].includes(transactionStatus)
        ? (transactionTime ? new Date(transactionTime).toISOString() : new Date().toISOString())
        : null,
      expiry_time: expiryTime ? new Date(expiryTime).toISOString() : null,
      raw_notification: notification,
    };

    const { data: existingTx } = await supabaseAdmin
      .from('transactions')
      .select('id')
      .eq('order_id', order.id)
      .maybeSingle();

    if (existingTx) {
      const { error: txError } = await supabaseAdmin
        .from('transactions')
        .update(transactionPayload)
        .eq('id', existingTx.id);
      if (txError) throw txError;
    } else {
      const { error: txError } = await supabaseAdmin
        .from('transactions')
        .insert(transactionPayload);
      if (txError) throw txError;
    }

    // If payment failed/cancelled, restore stock
    if (['cancel', 'deny', 'expire'].includes(transactionStatus)) {
      const { data: orderItems } = await supabaseAdmin
        .from('order_items')
        .select('product_id, quantity')
        .eq('order_id', order.id);

      if (orderItems) {
        for (const item of orderItems) {
          const { data: product } = await supabaseAdmin
            .from('products')
            .select('stock')
            .eq('id', item.product_id)
            .single();

          if (product) {
            await supabaseAdmin
              .from('products')
              .update({ stock: product.stock + item.quantity })
              .eq('id', item.product_id);
          }
        }
      }
    }

    console.log(`✅ Webhook processed: ${midtransOrderId} → ${transactionStatus} → order status: ${newOrderStatus}`);
    res.json({ success: true, message: 'Notification processed successfully' });
  } catch (error) {
    console.error('Webhook handler error:', error);
    res.status(500).json({ success: false, message: 'Failed to process notification' });
  }
};

module.exports = { handleMidtransNotification };
