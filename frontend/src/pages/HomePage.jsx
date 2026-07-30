import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import api from '../lib/api'
import ProductCard from '../components/ProductCard'
import { ProductCardSkeleton } from '../components/SkeletonLoader'
import PageTransition from '../components/PageTransition'
import HeroBanner from '../components/HeroBanner'
import FlashSaleSection from '../components/FlashSaleSection'
import CategoryGrid from '../components/CategoryGrid'

const CATEGORIES_LABEL = 'Semua Produk'

export default function HomePage() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('')
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [activeTab, setActiveTab] = useState('popular') // popular, latest, discount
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

      // Tab sorting mapping
      if (activeTab === 'latest') {
        params.sort = 'created_at'
        params.order = 'desc'
      } else if (activeTab === 'discount') {
        params.sort = 'price'
        params.order = 'asc'
      }

      const { data } = await api.get('/api/products', { params })
      setProducts(data.data || [])
      setTotalPages(data.pagination?.totalPages || 1)
      setTotal(data.pagination?.total || 0)
    } catch (err) {
      console.error('Failed to fetch products', err)
    } finally {
      setLoading(false)
    }
  }, [page, selectedCategory, search, activeTab])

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
      <main className="container-app py-6 pb-20 md:pb-8">
        {/* 1. Hero Promo Banner Slider */}
        <HeroBanner />

        {/* 2. Visual Category Grid */}
        <CategoryGrid
          selectedCategory={selectedCategory}
          onSelectCategory={handleCategory}
        />

        {/* 3. Flash Sale Section */}
        <FlashSaleSection products={products} />

        {/* 4. Main Products Header & Search */}
        <section className="mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
                {selectedCategory ? `Kategori: ${selectedCategory}` : 'Rekomendasi Produk'}
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                {total > 0 ? `Menampilkan ${total} produk pilihan` : 'Temukan produk impianmu'}
              </p>
            </div>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="flex gap-2 max-w-sm w-full">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="Cari produk di ShopMin..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="input pl-9 text-xs sm:text-sm"
                />
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                </svg>
              </div>
              <button type="submit" className="btn-primary text-xs px-4 py-2 shrink-0">
                Cari
              </button>
            </form>
          </div>

          {/* Filter Tabs & Category Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-3">
            {/* Tabs */}
            <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
              {[
                { id: 'popular', label: '🔥 Terpopuler' },
                { id: 'latest', label: '✨ Terbaru' },
                { id: 'discount', label: '🏷️ Harga Terendah' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => { setActiveTab(tab.id); setPage(1) }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 ${
                    activeTab === tab.id
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Clear Filter button if active */}
            {selectedCategory && (
              <button
                onClick={() => setSelectedCategory('')}
                className="text-xs text-red-500 hover:text-red-700 font-medium flex items-center gap-1"
              >
                ✕ Hapus Filter ({selectedCategory})
              </button>
            )}
          </div>
        </section>

        {/* 5. Product Grid */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <p className="text-5xl mb-3">🛍️</p>
            <p className="text-gray-900 font-bold text-base mb-1">Produk Tidak Ditemukan</p>
            <p className="text-xs text-gray-500 mb-4">Coba cari dengan kata kunci lain atau pilih kategori lain</p>
            <button
              onClick={() => { setSelectedCategory(''); setSearch(''); setSearchInput('') }}
              className="btn-primary text-xs"
            >
              Tampilkan Semua Produk
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {products.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        )}

        {/* 6. Pagination */}
        {!loading && totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-10">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="btn-secondary px-4 py-2 text-xs disabled:opacity-40"
            >
              ← Sebelumnya
            </button>
            <span className="flex items-center px-4 text-sm font-semibold text-gray-600">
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
