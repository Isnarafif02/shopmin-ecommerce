import { useState, useEffect } from 'react'
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import api from '../lib/api'
import PageTransition from '../components/PageTransition'
import { formatPrice, formatDate, getStatusBadge } from '../utils/helpers'

export default function OrderDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const paymentStatus = searchParams.get('payment')

  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get(`/api/orders/${id}`)
        setOrder(data.data)
      } catch {
        navigate('/orders', { replace: true })
      } finally {
        setLoading(false)
      }
    }
    fetch()
    // Poll for status updates if waiting_payment
    const interval = setInterval(() => {
      if (order?.status === 'waiting_payment') fetch()
    }, 5000)
    return () => clearInterval(interval)
  }, [id])

  if (loading) {
    return (
      <PageTransition>
        <div className="container-app py-10">
          <div className="space-y-4">
            <div className="skeleton h-6 w-48 rounded" />
            <div className="skeleton h-40 rounded-xl" />
            <div className="skeleton h-60 rounded-xl" />
          </div>
        </div>
      </PageTransition>
    )
  }

  if (!order) return null

  const { cls, label } = getStatusBadge(order.status)
  const transaction = order.transactions?.[0]

  return (
    <PageTransition>
      <main className="container-app py-8 max-w-2xl">
        {/* Payment status banner */}
        {paymentStatus === 'finish' && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 rounded-xl mb-5 flex items-center gap-2">
            ✅ Pembayaran berhasil! Pesanan Anda sedang diproses.
          </motion.div>
        )}
        {paymentStatus === 'pending' && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="bg-yellow-50 border border-yellow-200 text-yellow-700 text-sm px-4 py-3 rounded-xl mb-5">
            ⏳ Menunggu konfirmasi pembayaran...
          </motion.div>
        )}
        {paymentStatus === 'error' && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl mb-5">
            ❌ Pembayaran gagal. Silakan hubungi kami jika butuh bantuan.
          </motion.div>
        )}

        {/* Order Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <button onClick={() => navigate('/orders')} className="text-xs text-gray-500 hover:text-gray-900 mb-1 transition-colors flex items-center gap-1">
              ← Kembali ke Pesanan
            </button>
            <h1 className="text-xl font-semibold text-gray-900">Detail Pesanan</h1>
          </div>
          <span className={cls}>{label}</span>
        </div>

        {/* Order Info */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="card p-5 mb-4 space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">ID Pesanan</span>
            <span className="font-mono text-gray-900 text-xs">{order.id.split('-')[0].toUpperCase()}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Tanggal</span>
            <span className="text-gray-900">{formatDate(order.created_at)}</span>
          </div>
          {transaction?.payment_method && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Metode Bayar</span>
              <span className="text-gray-900 capitalize">{transaction.payment_method}</span>
            </div>
          )}
          {transaction?.paid_at && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Dibayar</span>
              <span className="text-gray-900">{formatDate(transaction.paid_at)}</span>
            </div>
          )}
        </motion.div>

        {/* Order Items */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }} className="card p-5 mb-4">
          <h2 className="font-semibold text-gray-900 mb-4">Item Pesanan</h2>
          <div className="space-y-4">
            {order.order_items?.map((item) => (
              <div key={item.id} className="flex items-center gap-3">
                {item.product_image_url && (
                  <img src={item.product_image_url} alt={item.product_name}
                    className="w-14 h-14 object-cover rounded-lg bg-gray-100 shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{item.product_name}</p>
                  <p className="text-xs text-gray-500">×{item.quantity} · {formatPrice(item.price)}/item</p>
                </div>
                <p className="text-sm font-semibold text-gray-900 shrink-0">
                  {formatPrice(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>
          <div className="divider" />
          <div className="flex justify-between font-semibold text-gray-900">
            <span>Total</span>
            <span>{formatPrice(order.total_amount)}</span>
          </div>
        </motion.div>

        {/* Shipping Address */}
        {order.shipping_address && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }} className="card p-5">
            <h2 className="font-semibold text-gray-900 mb-3">Alamat Pengiriman</h2>
            <p className="text-sm font-medium text-gray-800">{order.shipping_address.name}</p>
            <p className="text-sm text-gray-600">{order.shipping_address.phone}</p>
            <p className="text-sm text-gray-600 mt-1">
              {order.shipping_address.address}
              {order.shipping_address.city && `, ${order.shipping_address.city}`}
              {order.shipping_address.postal_code && ` ${order.shipping_address.postal_code}`}
            </p>
          </motion.div>
        )}

        <div className="mt-6">
          <Link to="/" className="btn-primary w-full text-center">Lanjut Belanja</Link>
        </div>
      </main>
    </PageTransition>
  )
}
