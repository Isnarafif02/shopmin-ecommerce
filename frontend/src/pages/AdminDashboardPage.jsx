import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import api from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { formatPrice, formatDate, getStatusBadge } from '../utils/helpers'

const StatCard = ({ label, value, icon, color }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    className="card p-5"
  >
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
      </div>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${color}`}>
        {icon}
      </div>
    </div>
  </motion.div>
)

export default function AdminDashboardPage() {
  const { signOut } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get('/api/admin/dashboard')
        setStats(data.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [])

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
              <Link to="/admin" className="text-xs font-medium text-accent-600 border-b-2 border-accent-600 pb-0.5">
                Dashboard
              </Link>
              <Link to="/admin/products" className="text-xs font-medium text-gray-500 hover:text-gray-900 transition-colors">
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
        <div className="mb-8">
          <h1 className="text-xl font-semibold text-gray-900">Admin Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">Ringkasan aktivitas toko</p>
        </div>

        {/* Stats Grid */}
        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="card p-5 h-24 skeleton" />
            ))}
          </div>
        ) : stats ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard label="Total Produk" value={stats.stats.totalProducts} icon="📦" color="bg-blue-50" />
            <StatCard label="Total Pesanan" value={stats.stats.totalOrders} icon="🛒" color="bg-purple-50" />
            <StatCard label="Revenue" value={formatPrice(stats.stats.totalRevenue)} icon="💰" color="bg-green-50" />
            <StatCard label="Total User" value={stats.stats.totalUsers} icon="👥" color="bg-orange-50" />
          </div>
        ) : null}

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent Orders */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="card">
            <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
              <h2 className="font-semibold text-gray-900 text-sm">Pesanan Terbaru</h2>
              <Link to="/admin/orders" className="text-xs text-accent-600 hover:text-accent-700">Lihat semua</Link>
            </div>
            <div className="divide-y divide-gray-50">
              {(stats?.recentOrders || []).length === 0 ? (
                <p className="text-sm text-gray-500 p-5 text-center">Belum ada pesanan</p>
              ) : (
                stats?.recentOrders?.map((order) => {
                  const { cls, label } = getStatusBadge(order.status)
                  return (
                    <div key={order.id} className="px-5 py-3 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-medium text-gray-900">{order.user_profiles?.full_name || 'User'}</p>
                        <p className="text-xs text-gray-500">{formatDate(order.created_at)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-semibold text-gray-900 mb-1">{formatPrice(order.total_amount)}</p>
                        <span className={`${cls} text-[10px]`}>{label}</span>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </motion.div>

          {/* Low Stock Products */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="card">
            <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
              <h2 className="font-semibold text-gray-900 text-sm">Stok Menipis</h2>
              <Link to="/admin/products" className="text-xs text-accent-600 hover:text-accent-700">Kelola produk</Link>
            </div>
            <div className="divide-y divide-gray-50">
              {(stats?.lowStockProducts || []).length === 0 ? (
                <p className="text-sm text-gray-500 p-5 text-center">Semua stok aman ✅</p>
              ) : (
                stats?.lowStockProducts?.map((product) => (
                  <div key={product.id} className="px-5 py-3 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-gray-900 truncate max-w-[200px]">{product.name}</p>
                      <p className="text-[11px] text-gray-500">{product.category}</p>
                    </div>
                    <span className={`badge text-xs ${product.stock === 0 ? 'badge-failed' : 'badge-pending'}`}>
                      {product.stock === 0 ? 'Habis' : `Sisa ${product.stock}`}
                    </span>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  )
}
