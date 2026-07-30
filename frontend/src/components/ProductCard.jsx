import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useCart } from '../context/CartContext'
import toast from 'react-hot-toast'

const formatPrice = (price) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price)

export default function ProductCard({ product, index = 0 }) {
  const { addItem } = useCart()

  const handleAddToCart = (e) => {
    e.preventDefault()
    e.stopPropagation()
    addItem(product, 1)
    toast.success('Ditambahkan ke keranjang 🛒', { duration: 2000 })
  }

  // Calculate fake discount & ratings for rich e-commerce feel
  const discountPct = (index * 7 + 12) % 35 + 10
  const originalPrice = product.price * (1 + discountPct / 100)
  const rating = (4.7 + (index % 3) * 0.1).toFixed(1)
  const soldCount = `${(1.2 + (index % 5) * 0.8).toFixed(1)}rb`

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
      whileHover={{ y: -4 }}
      className="group"
    >
      <Link to={`/product/${product.id}`} className="block">
        <div className="card overflow-hidden transition-all duration-300 group-hover:shadow-card-hover border border-gray-100/80 bg-white">
          {/* Product Image */}
          <div className="relative aspect-square overflow-hidden bg-gray-100">
            <motion.img
              src={product.image_url || 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=400'}
              alt={product.name}
              className="w-full h-full object-cover"
              whileHover={{ scale: 1.06 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=400'
              }}
            />

            {/* Diskon Badge */}
            <span className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-sm">
              -{discountPct}%
            </span>

            {/* Gratis Ongkir Badge */}
            <span className="absolute bottom-2 left-2 bg-emerald-600/90 backdrop-blur-sm text-white text-[9px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 shadow-sm">
              🚚 Gratis Ongkir
            </span>

            {/* Out of Stock Overlay */}
            {product.stock === 0 && (
              <div className="absolute inset-0 bg-white/80 backdrop-blur-[1px] flex items-center justify-center">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider bg-gray-100 px-3 py-1 rounded-full">Habis</span>
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="p-3.5 flex flex-col justify-between flex-1">
            <div>
              {product.category && (
                <p className="text-[10px] font-semibold text-accent-600 uppercase tracking-wider mb-1">
                  {product.category}
                </p>
              )}
              <h3 className="text-xs sm:text-sm font-medium text-gray-900 line-clamp-2 mb-1.5 group-hover:text-accent-600 transition-colors leading-snug">
                {product.name}
              </h3>
            </div>

            <div>
              {/* Rating & Sold count */}
              <div className="flex items-center gap-1 text-[11px] text-gray-500 mb-2">
                <span className="text-amber-400">⭐</span>
                <span className="font-bold text-gray-800">{rating}</span>
                <span className="text-gray-300">|</span>
                <span>{soldCount} terjual</span>
              </div>

              {/* Prices & Add button */}
              <div className="flex items-end justify-between gap-1">
                <div>
                  <p className="text-[10px] text-gray-400 line-through leading-tight">
                    {formatPrice(originalPrice)}
                  </p>
                  <p className="text-sm sm:text-base font-extrabold text-gray-900 leading-tight">
                    {formatPrice(product.price)}
                  </p>
                </div>

                <motion.button
                  onClick={handleAddToCart}
                  disabled={product.stock === 0}
                  whileTap={{ scale: 0.88 }}
                  className="p-2 rounded-xl bg-accent-600 text-white hover:bg-accent-700
                             transition-colors duration-200 disabled:opacity-40 disabled:cursor-not-allowed shadow-sm shrink-0"
                  title="Tambah ke keranjang"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                  </svg>
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
