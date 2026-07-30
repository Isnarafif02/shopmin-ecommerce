import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import api from '../lib/api'
import PageTransition from '../components/PageTransition'
import { formatPrice } from '../utils/helpers'
import toast from 'react-hot-toast'

export default function CheckoutPage() {
  const { items, totalAmount, clearCart } = useCart()
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [shippingAddress, setShippingAddress] = useState({
    name: profile?.full_name || '',
    phone: profile?.phone || '',
    address: profile?.address || '',
    city: '',
    postal_code: '',
  })

  if (items.length === 0) {
    navigate('/cart')
    return null
  }

  const handleInputChange = (e) => {
    setShippingAddress((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleCheckout = async () => {
    if (!shippingAddress.name || !shippingAddress.phone || !shippingAddress.address) {
      toast.error('Nama, nomor telepon, dan alamat wajib diisi')
      return
    }

    setLoading(true)

    try {
      // 1. Create order
      const orderPayload = {
        items: items.map((item) => ({ product_id: item.id, quantity: item.quantity })),
        shipping_address: shippingAddress,
      }

      const { data: orderData } = await api.post('/api/orders', orderPayload)
      const orderId = orderData.data.id

      // 2. Get Snap token
      const { data: checkoutData } = await api.post('/api/checkout', { order_id: orderId })
      const snapToken = checkoutData.data.snap_token

      // 3. Open Midtrans Snap popup
      window.snap.pay(snapToken, {
        onSuccess: (result) => {
          toast.success('Pembayaran berhasil! 🎉')
          clearCart()
          navigate(`/orders/${orderId}`)
        },
        onPending: (result) => {
          toast('Menunggu pembayaran...', { icon: '⏳' })
          clearCart()
          navigate(`/orders/${orderId}`)
        },
        onError: (result) => {
          toast.error('Pembayaran gagal. Silakan coba lagi.')
          navigate(`/orders/${orderId}`)
        },
        onClose: () => {
          toast('Pembayaran dibatalkan', { icon: '❌' })
          navigate(`/orders/${orderId}`)
        },
      })
    } catch (err) {
      console.error('Checkout error:', err)
      toast.error(err?.response?.data?.message || 'Terjadi kesalahan. Silakan coba lagi.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <PageTransition>
      <main className="container-app py-8">
        <h1 className="text-xl font-semibold text-gray-900 mb-6">Checkout</h1>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Shipping Form */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="card p-6"
            >
              <h2 className="font-semibold text-gray-900 mb-5">Informasi Pengiriman</h2>
              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Nama Penerima *</label>
                    <input name="name" value={shippingAddress.name} onChange={handleInputChange}
                      placeholder="Nama lengkap" className="input" required />
                  </div>
                  <div>
                    <label className="label">Nomor Telepon *</label>
                    <input name="phone" value={shippingAddress.phone} onChange={handleInputChange}
                      placeholder="08xxxxxxxxxx" className="input" required />
                  </div>
                </div>
                <div>
                  <label className="label">Alamat Lengkap *</label>
                  <textarea name="address" value={shippingAddress.address} onChange={handleInputChange}
                    placeholder="Jl. Nama Jalan No. XX, RT/RW..." rows={3}
                    className="input resize-none" required />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Kota</label>
                    <input name="city" value={shippingAddress.city} onChange={handleInputChange}
                      placeholder="Jakarta" className="input" />
                  </div>
                  <div>
                    <label className="label">Kode Pos</label>
                    <input name="postal_code" value={shippingAddress.postal_code} onChange={handleInputChange}
                      placeholder="12345" className="input" />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Order Summary */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="card p-5 sticky top-24"
            >
              <h2 className="font-semibold text-gray-900 mb-4">Ringkasan Pesanan</h2>

              <div className="space-y-3 mb-4">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <img src={item.image_url} alt={item.name}
                      className="w-12 h-12 object-cover rounded-lg bg-gray-100 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-800 truncate">{item.name}</p>
                      <p className="text-xs text-gray-500">×{item.quantity}</p>
                    </div>
                    <p className="text-xs font-semibold text-gray-900 shrink-0">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="divider" />

              <div className="flex justify-between font-semibold text-gray-900 mb-5">
                <span>Total</span>
                <span>{formatPrice(totalAmount)}</span>
              </div>

              <motion.button
                onClick={handleCheckout}
                disabled={loading}
                whileTap={{ scale: 0.98 }}
                className="btn-primary w-full"
              >
                {loading ? (
                  <span className="flex items-center gap-2 justify-center">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Memproses...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                    </svg>
                    Bayar Sekarang
                  </span>
                )}
              </motion.button>

              <p className="text-[11px] text-gray-400 text-center mt-3">
                Pembayaran aman via Midtrans 🔒
              </p>
            </motion.div>
          </div>
        </div>
      </main>
    </PageTransition>
  )
}
