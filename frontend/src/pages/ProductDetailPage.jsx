import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import api from '../lib/api'
import { useCart } from '../context/CartContext'
import PageTransition from '../components/PageTransition'
import ProductCard from '../components/ProductCard'
import { formatPrice } from '../utils/helpers'
import toast from 'react-hot-toast'

const COLORS = [
  { name: 'Hitam', hex: '#18181b' },
  { name: 'Putih', hex: '#ffffff' },
  { name: 'Navy', hex: '#1e3a8a' },
  { name: 'Abu-abu', hex: '#6b7280' },
]

const SIZES = ['S', 'M', 'L', 'XL']

export default function ProductDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addItem } = useCart()

  const [product, setProduct] = useState(null)
  const [relatedProducts, setRelatedProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)

  // Varian states
  const [selectedColor, setSelectedColor] = useState('Hitam')
  const [selectedSize, setSelectedSize] = useState('M')
  const [activeTab, setActiveTab] = useState('detail') // detail, ulasan, pengiriman

  useEffect(() => {
    const fetch = async () => {
      setLoading(true)
      try {
        const { data } = await api.get(`/api/products/${id}`)
        setProduct(data.data)

        // Fetch related products in same category
        if (data.data?.category) {
          const { data: relData } = await api.get('/api/products', {
            params: { category: data.data.category, limit: 4 },
          })
          setRelatedProducts((relData.data || []).filter((p) => p.id !== id))
        }
      } catch {
        navigate('/', { replace: true })
      } finally {
        setLoading(false)
      }
    }
    fetch()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [id])

  if (loading) {
    return (
      <PageTransition>
        <div className="container-app py-10">
          <div className="grid md:grid-cols-2 gap-8">
            <div className="aspect-square skeleton rounded-2xl" />
            <div className="space-y-4">
              <div className="skeleton h-8 w-3/4 rounded" />
              <div className="skeleton h-6 w-1/4 rounded" />
              <div className="skeleton h-24 rounded-xl" />
              <div className="skeleton h-12 w-full rounded-xl" />
            </div>
          </div>
        </div>
      </PageTransition>
    )
  }

  if (!product) return null

  const discountPct = 20
  const originalPrice = product.price * 1.25

  const handleAddToCart = () => {
    addItem(product, quantity, { color: selectedColor, size: selectedSize })
    toast.success(`${product.name} (${selectedColor}, ${selectedSize}) ditambahkan! 🛒`)
  }

  const handleBuyNow = () => {
    addItem(product, quantity, { color: selectedColor, size: selectedSize })
    navigate('/cart')
  }

  return (
    <PageTransition>
      <main className="container-app py-8 pb-20 md:pb-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-gray-500 mb-6">
          <Link to="/" className="hover:text-gray-900">Beranda</Link>
          <span>/</span>
          {product.category && (
            <>
              <span className="hover:text-gray-900">{product.category}</span>
              <span>/</span>
            </>
          )}
          <span className="text-gray-900 font-medium truncate max-w-[200px]">{product.name}</span>
        </nav>

        {/* Product Info Grid */}
        <div className="grid md:grid-cols-2 gap-8 lg:gap-12 mb-14">
          {/* Product Image */}
          <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}>
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-100 border border-gray-100 shadow-sm">
              <img
                src={product.image_url || 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=800'}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-3 left-3 bg-red-500 text-white text-xs font-black px-2.5 py-1 rounded-md shadow-sm">
                -{discountPct}%
              </span>
            </div>
          </motion.div>

          {/* Product Actions & Details */}
          <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} className="flex flex-col justify-between">
            <div>
              {product.category && (
                <span className="inline-block text-xs font-bold text-accent-600 uppercase tracking-wider bg-accent-50 px-2.5 py-1 rounded-md mb-2">
                  {product.category}
                </span>
              )}

              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2 leading-snug">
                {product.name}
              </h1>

              {/* Rating & Sales preview */}
              <div className="flex items-center gap-2 text-xs text-gray-500 mb-4">
                <div className="flex items-center text-amber-400">⭐ <span className="font-bold text-gray-900 ml-1">4.9</span></div>
                <span>•</span>
                <span className="text-gray-600 font-medium">1.4rb Ulasan</span>
                <span>•</span>
                <span className="text-gray-600 font-medium">3.2rb Terjual</span>
              </div>

              {/* Price */}
              <div className="bg-gray-50 p-4 rounded-2xl mb-6 flex items-baseline gap-3">
                <span className="text-2xl sm:text-3xl font-extrabold text-gray-900">
                  {formatPrice(product.price)}
                </span>
                <span className="text-sm text-gray-400 line-through">
                  {formatPrice(originalPrice)}
                </span>
              </div>

              {/* Varian Warna */}
              <div className="mb-5">
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-2">
                  Pilih Warna: <span className="text-accent-600 font-semibold">{selectedColor}</span>
                </label>
                <div className="flex items-center gap-2">
                  {COLORS.map((c) => (
                    <button
                      key={c.name}
                      onClick={() => setSelectedColor(c.name)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-2 ${
                        selectedColor === c.name
                          ? 'border-accent-600 bg-accent-50 text-accent-700 font-bold shadow-sm'
                          : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <span className="w-3.5 h-3.5 rounded-full border border-black/10 shadow-inner" style={{ backgroundColor: c.hex }} />
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Varian Ukuran */}
              <div className="mb-6">
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-2">
                  Pilih Ukuran: <span className="text-accent-600 font-semibold">{selectedSize}</span>
                </label>
                <div className="flex items-center gap-2">
                  {SIZES.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`w-10 h-10 rounded-xl text-xs font-bold border transition-all flex items-center justify-center ${
                        selectedSize === size
                          ? 'border-accent-600 bg-accent-600 text-white shadow-sm'
                          : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity */}
              <div className="mb-6">
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-2">
                  Jumlah:
                </label>
                <div className="flex items-center gap-3">
                  <div className="flex items-center border border-gray-200 rounded-xl bg-white">
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      className="px-3 py-2 text-gray-600 hover:text-gray-900 disabled:opacity-30 font-bold"
                    >
                      −
                    </button>
                    <span className="px-4 text-sm font-semibold text-gray-900">{quantity}</span>
                    <button
                      onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                      disabled={quantity >= product.stock}
                      className="px-3 py-2 text-gray-600 hover:text-gray-900 disabled:opacity-30 font-bold"
                    >
                      +
                    </button>
                  </div>
                  <span className="text-xs text-gray-500 font-medium">
                    Stok tersisa <strong className="text-gray-900">{product.stock}</strong> pcs
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4 border-t border-gray-100">
              <motion.button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                whileTap={{ scale: 0.97 }}
                className="btn-secondary flex-1 py-3 text-sm flex items-center justify-center gap-2 font-bold"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                + Keranjang
              </motion.button>

              <motion.button
                onClick={handleBuyNow}
                disabled={product.stock === 0}
                whileTap={{ scale: 0.97 }}
                className="btn-primary flex-1 py-3 text-sm font-bold shadow-md"
              >
                Beli Sekarang
              </motion.button>
            </div>
          </motion.div>
        </div>

        {/* Tab Detail & Ulasan */}
        <section className="mb-14 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex border-b border-gray-100 mb-5 gap-6">
            {[
              { id: 'detail', label: 'Deskripsi Produk' },
              { id: 'ulasan', label: 'Ulasan Pembeli (1.4k)' },
              { id: 'pengiriman', label: 'Estimasi Pengiriman' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`pb-3 text-sm font-bold border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-accent-600 text-accent-600'
                    : 'border-transparent text-gray-500 hover:text-gray-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'detail' && (
            <div className="text-sm text-gray-700 leading-relaxed space-y-3">
              <p>{product.description || 'Tidak ada deskripsi untuk produk ini.'}</p>
              <ul className="list-disc pl-5 space-y-1 text-gray-600 text-xs">
                <li>Bahan berkualitas tinggi, nyaman digunakan seharian</li>
                <li>Jahitan rapi & presisi standar ekspor</li>
                <li>Garansi 100% Original ShopMin Official Store</li>
              </ul>
            </div>
          )}

          {activeTab === 'ulasan' && (
            <div className="space-y-4">
              <div className="flex items-center gap-4 bg-amber-50/60 p-4 rounded-xl">
                <div className="text-center">
                  <p className="text-3xl font-extrabold text-gray-900">4.9</p>
                  <p className="text-xs text-amber-500">⭐⭐⭐⭐⭐</p>
                </div>
                <p className="text-xs text-gray-600">
                  98% pembeli merasa sangat puas dengan produk ini.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'pengiriman' && (
            <div className="text-xs text-gray-600 space-y-2">
              <p className="font-semibold text-gray-900">🚚 Pengiriman Regular & Instant</p>
              <p>Dikirim dari: <strong>Jakarta Selatan</strong></p>
              <p>Estimasi tiba: <strong>1 - 3 Hari Kerja</strong> (Gratis Ongkir min. belanja Rp 50.000)</p>
            </div>
          )}
        </section>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-4">Produk Serupa</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {relatedProducts.map((relProduct, idx) => (
                <ProductCard key={relProduct.id} product={relProduct} index={idx} />
              ))}
            </div>
          </section>
        )}
      </main>
    </PageTransition>
  )
}
