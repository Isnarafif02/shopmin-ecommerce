import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import api from '../lib/api'
import { useCart } from '../context/CartContext'
import { DetailSkeleton } from '../components/SkeletonLoader'
import PageTransition from '../components/PageTransition'
import { formatPrice } from '../utils/helpers'

export default function ProductDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addItem } = useCart()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [imageLoaded, setImageLoaded] = useState(false)

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get(`/api/products/${id}`)
        setProduct(data.data)
      } catch {
        navigate('/', { replace: true })
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [id, navigate])

  const handleAddToCart = () => {
    addItem(product, quantity)
  }

  const handleBuyNow = () => {
    addItem(product, quantity)
    navigate('/cart')
  }

  if (loading) {
    return (
      <PageTransition>
        <div className="container-app py-10">
          <DetailSkeleton />
        </div>
      </PageTransition>
    )
  }

  if (!product) return null

  const isOutOfStock = product.stock === 0
  const isLowStock = product.stock > 0 && product.stock <= 5

  return (
    <PageTransition>
      <main className="container-app py-8">
        {/* Breadcrumb */}
        <nav className="mb-6 text-sm text-gray-500 flex items-center gap-2">
          <button onClick={() => navigate('/')} className="hover:text-gray-900 transition-colors">
            Produk
          </button>
          <span>/</span>
          <span className="text-gray-900 truncate max-w-xs">{product.name}</span>
        </nav>

        <div className="grid md:grid-cols-2 gap-10">
          {/* Product Image */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="relative aspect-square rounded-2xl overflow-hidden bg-gray-100"
          >
            {!imageLoaded && <div className="absolute inset-0 skeleton" />}
            <img
              src={product.image_url || 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=800'}
              alt={product.name}
              onLoad={() => setImageLoaded(true)}
              className={`w-full h-full object-cover transition-opacity duration-300 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
            />
          </motion.div>

          {/* Product Details */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="flex flex-col"
          >
            {product.category && (
              <p className="text-xs font-medium text-accent-600 uppercase tracking-wider mb-2">
                {product.category}
              </p>
            )}

            <h1 className="text-2xl font-semibold text-gray-900 leading-snug mb-3">
              {product.name}
            </h1>

            <p className="text-2xl font-bold text-gray-900 mb-4">
              {formatPrice(product.price)}
            </p>

            {/* Stock status */}
            <div className="flex items-center gap-2 mb-4">
              {isOutOfStock ? (
                <span className="badge-failed">Stok Habis</span>
              ) : isLowStock ? (
                <span className="badge-pending">Sisa {product.stock} item</span>
              ) : (
                <span className="badge-paid">Tersedia ({product.stock} stok)</span>
              )}
            </div>

            <div className="divider" />

            {/* Description */}
            {product.description && (
              <p className="text-sm text-gray-600 leading-relaxed mb-6">
                {product.description}
              </p>
            )}

            {/* Quantity selector */}
            {!isOutOfStock && (
              <div className="flex items-center gap-3 mb-6">
                <span className="label mb-0">Jumlah:</span>
                <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3 py-2 text-gray-600 hover:bg-gray-50 transition-colors"
                  >
                    −
                  </button>
                  <span className="px-4 py-2 text-sm font-medium text-gray-900 min-w-[3rem] text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    className="px-3 py-2 text-gray-600 hover:bg-gray-50 transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <motion.button
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                whileTap={{ scale: 0.97 }}
                className="btn-secondary flex-1 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Tambah ke Keranjang
              </motion.button>
              <motion.button
                onClick={handleBuyNow}
                disabled={isOutOfStock}
                whileTap={{ scale: 0.97 }}
                className="btn-primary flex-1 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Beli Sekarang
              </motion.button>
            </div>
          </motion.div>
        </div>
      </main>
    </PageTransition>
  )
}
