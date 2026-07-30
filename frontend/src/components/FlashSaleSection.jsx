import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { formatPrice } from '../utils/helpers'

export default function FlashSaleSection({ products = [] }) {
  // Live Countdown Timer (HH:MM:SS)
  const [timeLeft, setTimeLeft] = useState({ hours: 4, minutes: 28, seconds: 45 })

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 }
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 }
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 }
        return { hours: 4, minutes: 0, seconds: 0 } // Reset
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  // Filter flash sale products or fallback to sample products
  const flashProducts = products.length > 0 ? products.slice(0, 4) : []

  if (flashProducts.length === 0) return null

  return (
    <section className="bg-gradient-to-r from-red-600 to-orange-500 rounded-2xl p-5 sm:p-6 text-white mb-10 shadow-lg relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-white text-red-600 px-3 py-1 rounded-lg font-black text-sm uppercase tracking-wide shadow-sm">
            <span>⚡</span>
            <span>FLASH SALE</span>
          </div>

          {/* Countdown Clock */}
          <div className="flex items-center gap-1 font-mono text-xs font-bold">
            <span className="bg-black/30 px-2 py-1 rounded text-white min-w-[24px] text-center">
              {String(timeLeft.hours).padStart(2, '0')}
            </span>
            <span>:</span>
            <span className="bg-black/30 px-2 py-1 rounded text-white min-w-[24px] text-center">
              {String(timeLeft.minutes).padStart(2, '0')}
            </span>
            <span>:</span>
            <span className="bg-black/30 px-2 py-1 rounded text-white min-w-[24px] text-center">
              {String(timeLeft.seconds).padStart(2, '0')}
            </span>
          </div>
        </div>

        <Link
          to="/"
          className="text-xs font-semibold text-white/90 hover:text-white flex items-center gap-1 hover:underline self-end sm:self-auto"
        >
          Lihat Semua Promo →
        </Link>
      </div>

      {/* Flash Sale Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {flashProducts.map((product, idx) => {
          const discountPct = Math.floor(15 + (idx * 12) % 35) // Random discount
          const originalPrice = product.price * (1 + discountPct / 100)
          const stockPercent = Math.min(95, 45 + idx * 15)

          return (
            <motion.div
              key={product.id || idx}
              whileHover={{ y: -4 }}
              className="bg-white rounded-xl p-3 text-gray-900 shadow-sm flex flex-col justify-between"
            >
              <Link to={`/product/${product.id}`} className="block">
                <div className="relative aspect-square rounded-lg overflow-hidden bg-gray-100 mb-2">
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-1.5 left-1.5 bg-red-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded">
                    -{discountPct}%
                  </span>
                </div>

                <p className="text-xs font-medium line-clamp-1 mb-1 group-hover:text-red-600">
                  {product.name}
                </p>

                <p className="text-xs font-bold text-red-600">{formatPrice(product.price)}</p>
                <p className="text-[10px] text-gray-400 line-through">
                  {formatPrice(originalPrice)}
                </p>
              </Link>

              {/* Progress Bar Stok */}
              <div className="mt-2">
                <div className="h-1.5 w-full bg-red-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-red-500 rounded-full"
                    style={{ width: `${stockPercent}%` }}
                  />
                </div>
                <p className="text-[9px] text-gray-500 font-semibold mt-1 text-center">
                  🔥 Terjual {stockPercent}%
                </p>
              </div>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}
