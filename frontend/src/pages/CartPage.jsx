import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import PageTransition from '../components/PageTransition'
import { formatPrice } from '../utils/helpers'

export default function CartPage() {
  const { items, removeItem, updateQuantity, totalAmount, clearCart } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()

  const handleCheckout = () => {
    if (!user) {
      navigate('/login?redirect=/checkout')
      return
    }
    navigate('/checkout')
  }

  if (items.length === 0) {
    return (
      <PageTransition>
        <main className="container-app py-20 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            <p className="text-5xl mb-4">🛒</p>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Keranjang Kosong</h2>
            <p className="text-sm text-gray-500 mb-6">Yuk mulai belanja dan temukan produk favoritmu!</p>
            <Link to="/" className="btn-primary">Mulai Belanja</Link>
          </motion.div>
        </main>
      </PageTransition>
    )
  }

  return (
    <PageTransition>
      <main className="container-app py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-semibold text-gray-900">
            Keranjang Belanja <span className="text-gray-400 font-normal text-base">({items.length} item)</span>
          </h1>
          <button onClick={clearCart} className="text-xs text-red-500 hover:text-red-700 transition-colors">
            Hapus semua
          </button>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-3">
            <AnimatePresence>
              {items.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="card p-4 flex gap-4"
                >
                  <img
                    src={item.image_url || 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=200'}
                    alt={item.name}
                    className="w-20 h-20 object-cover rounded-xl bg-gray-100 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between gap-2">
                      <div className="min-w-0">
                        {item.category && (
                          <p className="text-[11px] text-gray-400 uppercase tracking-wider">{item.category}</p>
                        )}
                        <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                        <p className="text-sm font-semibold text-gray-900 mt-1">{formatPrice(item.price)}</p>
                      </div>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-gray-300 hover:text-red-400 transition-colors shrink-0 mt-0.5"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="px-2.5 py-1 text-gray-600 hover:bg-gray-50 transition-colors text-sm"
                        >
                          −
                        </button>
                        <span className="px-3 py-1 text-sm font-medium text-gray-900 min-w-[2rem] text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.stock}
                          className="px-2.5 py-1 text-gray-600 hover:bg-gray-50 transition-colors text-sm disabled:opacity-40"
                        >
                          +
                        </button>
                      </div>
                      <p className="text-sm font-semibold text-accent-600">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Order Summary */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="card p-5 sticky top-24"
            >
              <h2 className="font-semibold text-gray-900 mb-4">Ringkasan Pesanan</h2>

              <div className="space-y-2.5 text-sm mb-4">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between text-gray-600">
                    <span className="truncate mr-2">{item.name} ×{item.quantity}</span>
                    <span className="shrink-0">{formatPrice(item.price * item.quantity)}</span>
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
                whileTap={{ scale: 0.98 }}
                className="btn-primary w-full"
              >
                Lanjut ke Pembayaran
              </motion.button>

              <Link to="/" className="btn-secondary w-full mt-2 text-center text-sm">
                Lanjut Belanja
              </Link>
            </motion.div>
          </div>
        </div>
      </main>
    </PageTransition>
  )
}
