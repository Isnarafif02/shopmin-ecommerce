import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import api from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { formatPrice } from '../utils/helpers'
import toast from 'react-hot-toast'

const emptyForm = {
  name: '', description: '', price: '', stock: '', image_url: '', category: '', is_active: true,
}

export default function AdminProductsPage() {
  const { signOut } = useAuth()
  const navigate = useNavigate()

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/api/admin/products', {
        params: { page, limit: 15, search: search || undefined },
      })
      setProducts(data.data || [])
      setTotalPages(data.pagination?.totalPages || 1)
    } catch (err) {
      toast.error('Gagal memuat produk')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchProducts() }, [page, search])

  const openCreate = () => {
    setEditingProduct(null)
    setForm(emptyForm)
    setModalOpen(true)
  }

  const openEdit = (product) => {
    setEditingProduct(product)
    setForm({
      name: product.name,
      description: product.description || '',
      price: product.price,
      stock: product.stock,
      image_url: product.image_url || '',
      category: product.category || '',
      is_active: product.is_active,
    })
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.name || !form.price || form.stock === '') {
      toast.error('Nama, harga, dan stok wajib diisi')
      return
    }
    setSaving(true)
    try {
      if (editingProduct) {
        await api.put(`/api/admin/products/${editingProduct.id}`, form)
        toast.success('Produk berhasil diperbarui')
      } else {
        await api.post('/api/admin/products', form)
        toast.success('Produk berhasil ditambahkan')
      }
      setModalOpen(false)
      fetchProducts()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Terjadi kesalahan')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/admin/products/${id}`)
      toast.success('Produk dinonaktifkan')
      setDeleteConfirm(null)
      fetchProducts()
    } catch {
      toast.error('Gagal menghapus produk')
    }
  }

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Admin Navbar */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-6 h-6 bg-accent-600 rounded-lg flex items-center justify-center">
                <span className="text-white text-[10px] font-bold">S</span>
              </div>
              <span className="text-sm font-semibold text-gray-900">ShopMin</span>
            </Link>
            <nav className="flex items-center gap-4">
              <Link to="/admin" className="text-xs font-medium text-gray-500 hover:text-gray-900 transition-colors">
                Dashboard
              </Link>
              <Link to="/admin/products" className="text-xs font-medium text-accent-600 border-b-2 border-accent-600 pb-0.5">
                Produk
              </Link>
            </nav>
          </div>
          <button onClick={handleSignOut} className="text-xs text-gray-500 hover:text-red-500 transition-colors">
            Keluar
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Header row */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Kelola Produk</h1>
            <p className="text-sm text-gray-500 mt-0.5">Tambah, edit, dan hapus produk</p>
          </div>
          <button onClick={openCreate} className="btn-primary">
            + Tambah Produk
          </button>
        </div>

        {/* Search */}
        <div className="mb-5">
          <input
            type="text"
            placeholder="Cari produk..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            className="input max-w-xs"
          />
        </div>

        {/* Products Table */}
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Produk</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Kategori</th>
                  <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Harga</th>
                  <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Stok</th>
                  <th className="text-center px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {loading ? (
                  Array.from({ length: 8 }).map((_, i) => (
                    <tr key={i}>
                      {Array.from({ length: 6 }).map((_, j) => (
                        <td key={j} className="px-5 py-4">
                          <div className="skeleton h-4 rounded" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : products.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-sm text-gray-500">
                      Tidak ada produk ditemukan
                    </td>
                  </tr>
                ) : (
                  products.map((product) => (
                    <motion.tr
                      key={product.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="hover:bg-gray-50/50 transition-colors"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <img src={product.image_url || 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=100'}
                            alt={product.name}
                            className="w-10 h-10 object-cover rounded-lg bg-gray-100 shrink-0" />
                          <div className="min-w-0">
                            <p className="font-medium text-gray-900 truncate max-w-[200px]">{product.name}</p>
                            <p className="text-xs text-gray-400 truncate max-w-[200px]">{product.description || '—'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-gray-600 text-xs">{product.category || '—'}</td>
                      <td className="px-5 py-4 text-right font-medium text-gray-900">{formatPrice(product.price)}</td>
                      <td className="px-5 py-4 text-right">
                        <span className={`font-medium ${product.stock === 0 ? 'text-red-500' : product.stock <= 5 ? 'text-yellow-600' : 'text-gray-900'}`}>
                          {product.stock}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-center">
                        <span className={`badge ${product.is_active ? 'badge-paid' : 'badge-cancelled'}`}>
                          {product.is_active ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center gap-2 justify-end">
                          <button onClick={() => openEdit(product)}
                            className="text-xs text-accent-600 hover:text-accent-700 font-medium transition-colors">
                            Edit
                          </button>
                          <button onClick={() => setDeleteConfirm(product.id)}
                            className="text-xs text-red-500 hover:text-red-700 font-medium transition-colors">
                            Hapus
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Table Pagination */}
          {!loading && totalPages > 1 && (
            <div className="flex justify-center gap-2 p-4 border-t border-gray-50">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
                className="btn-secondary px-3 py-1.5 text-xs disabled:opacity-40">←</button>
              <span className="flex items-center px-3 text-xs text-gray-600">{page} / {totalPages}</span>
              <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="btn-secondary px-3 py-1.5 text-xs disabled:opacity-40">→</button>
            </div>
          )}
        </div>
      </main>

      {/* Create/Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="fixed inset-0 bg-black/40 z-50 backdrop-blur-sm" />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ type: 'spring', stiffness: 350, damping: 30 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <form onSubmit={handleSave}
                className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-semibold text-gray-900">
                    {editingProduct ? 'Edit Produk' : 'Tambah Produk'}
                  </h2>
                  <button type="button" onClick={() => setModalOpen(false)}
                    className="text-gray-400 hover:text-gray-600 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="label">Nama Produk *</label>
                    <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Nama produk" className="input" required />
                  </div>
                  <div>
                    <label className="label">Deskripsi</label>
                    <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                      placeholder="Deskripsi produk..." rows={3} className="input resize-none" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="label">Harga (IDR) *</label>
                      <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })}
                        placeholder="150000" className="input" min="0" required />
                    </div>
                    <div>
                      <label className="label">Stok *</label>
                      <input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })}
                        placeholder="50" className="input" min="0" required />
                    </div>
                  </div>
                  <div>
                    <label className="label">URL Gambar</label>
                    <input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                      placeholder="https://..." className="input" />
                  </div>
                  <div>
                    <label className="label">Kategori</label>
                    <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                      placeholder="Fashion, Electronics, dll." className="input" />
                  </div>
                  {editingProduct && (
                    <div className="flex items-center gap-3">
                      <input type="checkbox" id="is_active" checked={form.is_active}
                        onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                        className="w-4 h-4 text-accent-600 rounded border-gray-300 focus:ring-accent-500" />
                      <label htmlFor="is_active" className="text-sm text-gray-700">Produk aktif</label>
                    </div>
                  )}
                </div>

                <div className="flex gap-3 mt-6">
                  <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1">
                    Batal
                  </button>
                  <button type="submit" disabled={saving} className="btn-primary flex-1">
                    {saving ? (
                      <span className="flex items-center gap-2">
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Menyimpan...
                      </span>
                    ) : (editingProduct ? 'Simpan Perubahan' : 'Tambah Produk')}
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Delete Confirm Modal */}
      <AnimatePresence>
        {deleteConfirm && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setDeleteConfirm(null)}
              className="fixed inset-0 bg-black/40 z-50 backdrop-blur-sm" />
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6" onClick={(e) => e.stopPropagation()}>
                <h3 className="font-semibold text-gray-900 mb-2">Nonaktifkan Produk?</h3>
                <p className="text-sm text-gray-500 mb-5">
                  Produk akan disembunyikan dari tampilan toko. Aksi ini dapat dibatalkan dengan mengaktifkan kembali produk.
                </p>
                <div className="flex gap-3">
                  <button onClick={() => setDeleteConfirm(null)} className="btn-secondary flex-1">Batal</button>
                  <button onClick={() => handleDelete(deleteConfirm)} className="btn-danger flex-1">Nonaktifkan</button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
