import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import api from '../lib/api'
import ProductCard from '../components/ProductCard'
import { ProductCardSkeleton } from '../components/SkeletonLoader'
import PageTransition from '../components/PageTransition'

const CATEGORIES_LABEL = 'Semua Kategori'

export default function HomePage() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('')
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)

  const fetchCategories = async () => {
    try {
      const { data } = await api.get('/api/products/categories')
      setCategories(data.data || [])
    } catch (err) {
      console.error('Failed to fetch categories', err)
    }
  }

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit: 12 }
      if (selectedCategory) params.category = selectedCategory
      if (search) params.search = search

      const { data } = await api.get('/api/products', { params })
      setProducts(data.data || [])
      setTotalPages(data.pagination?.totalPages || 1)
      setTotal(data.pagination?.total || 0)
    } catch (err) {
      console.error('Failed to fetch products', err)
    } finally {
      setLoading(false)
    }
  }, [page, selectedCategory, search])

  useEffect(() => { fetchCategories() }, [])
  useEffect(() => { fetchProducts() }, [fetchProducts])

  const handleSearch = (e) => {
    e.preventDefault()
    setSearch(searchInput)
    setPage(1)
  }

  const handleCategory = (cat) => {
    setSelectedCategory(cat)
    setPage(1)
  }

  return (
    <PageTransition>
      <main className="container-app py-8">
        {/* Hero */}
        <section className="mb-10">
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="text-2xl sm:text-3xl font-semibold text-gray-900 mb-1"
          >
            Produk Pilihan
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.05 }}
            className="text-gray-500 text-sm"
          >
            {total > 0 ? `${total} produk tersedia` : 'Temukan produk berkualitas'}
          </motion.p>
        </section>

        {/* Search & Filters */}
        <section className="mb-8 space-y-4">
          {/* Search bar */}
          <form onSubmit={handleSearch} className="flex gap-2 max-w-md">
            <input
              type="text"
              placeholder="Cari produk..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="input"
            />
            <button type="submit" className="btn-primary shrink-0">
              Cari
            </button>
          </form>

          {/* Category filter */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleCategory('')}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all duration-150 ${
                selectedCategory === ''
                  ? 'bg-accent-600 text-white border-accent-600'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-accent-300 hover:text-accent-600'
              }`}
            >
              {CATEGORIES_LABEL}
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => handleCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all duration-150 ${
                  selectedCategory === cat
                    ? 'bg-accent-600 text-white border-accent-600'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-accent-300 hover:text-accent-600'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-4xl mb-3">🔍</p>
            <p className="text-gray-900 font-medium mb-1">Produk tidak ditemukan</p>
            <p className="text-sm text-gray-500">Coba ubah kata kunci atau filter kategori</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-10">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="btn-secondary px-4 py-2 text-xs disabled:opacity-40"
            >
              ← Sebelumnya
            </button>
            <span className="flex items-center px-4 text-sm text-gray-600">
              {page} / {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="btn-secondary px-4 py-2 text-xs disabled:opacity-40"
            >
              Selanjutnya →
            </button>
          </div>
        )}
      </main>
    </PageTransition>
  )
}
