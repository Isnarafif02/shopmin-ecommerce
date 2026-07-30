import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useCart } from '../context/CartContext'

const formatPrice = (price) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price)

export default function ProductCard({ product, index = 0 }) {
  const { addItem } = useCart()

  const handleAddToCart = (e) => {
    e.preventDefault()
    e.stopPropagation()
    addItem(product, 1)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      whileHover={{ y: -4 }}
      className="group"
    >
      <Link to={`/product/${product.id}`} className="block">
        <div className="card overflow-hidden transition-shadow duration-300 group-hover:shadow-card-hover">
          {/* Product Image */}
          <div className="relative aspect-square overflow-hidden bg-gray-100">
            <motion.img
              src={product.image_url || 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=400'}
              alt={product.name}
              className="w-full h-full object-cover"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=400'
              }}
            />
            {product.stock === 0 && (
              <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Habis</span>
              </div>
            )}
            {product.stock > 0 && product.stock <= 5 && (
              <div className="absolute top-2 left-2">
                <span className="badge bg-red-50 text-red-600 text-[11px]">Sisa {product.stock}</span>
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="p-4">
            {product.category && (
              <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wider mb-1">
                {product.category}
              </p>
            )}
            <h3 className="text-sm font-medium text-gray-900 line-clamp-2 mb-2 group-hover:text-accent-600 transition-colors">
              {product.name}
            </h3>
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-gray-900">
                {formatPrice(product.price)}
              </p>
              <motion.button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                whileTap={{ scale: 0.9 }}
                className="p-1.5 rounded-lg bg-accent-50 text-accent-600 hover:bg-accent-600 hover:text-white
                           transition-colors duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
                title="Tambah ke keranjang"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
              </motion.button>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
