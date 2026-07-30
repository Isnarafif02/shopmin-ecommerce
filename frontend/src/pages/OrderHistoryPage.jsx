import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import api from '../lib/api'
import PageTransition from '../components/PageTransition'
import { OrderCardSkeleton } from '../components/SkeletonLoader'
import { formatPrice, formatDate, getStatusBadge } from '../utils/helpers'

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    const fetch = async () => {
      setLoading(true)
      try {
        const { data } = await api.get('/api/orders/history', { params: { page, limit: 10 } })
        setOrders(data.data || [])
        setTotalPages(data.pagination?.totalPages || 1)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [page])

  return (
    <PageTransition>
      <main className="container-app py-8">
        <h1 className="text-xl font-semibold text-gray-900 mb-6">Riwayat Pesanan</h1>

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => <OrderCardSkeleton key={i} />)}
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-4xl mb-3">📦</p>
            <p className="font-medium text-gray-900 mb-1">Belum ada pesanan</p>
            <p className="text-sm text-gray-500 mb-6">Yuk mulai belanja sekarang!</p>
            <Link to="/" className="btn-primary">Belanja Sekarang</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order, i) => {
              const { cls, label } = getStatusBadge(order.status)
              const firstItem = order.order_items?.[0]
              const extraItems = (order.order_items?.length || 0) - 1

              return (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: i * 0.05 }}
                >
                  <Link
                    to={`/orders/${order.id}`}
                    className="card p-5 flex items-center gap-4 hover:shadow-card-hover transition-shadow duration-200 block"
                  >
                    {/* Thumbnail */}
                    {firstItem?.product_image_url ? (
                      <img src={firstItem.product_image_url} alt={firstItem.product_name}
                        className="w-16 h-16 object-cover rounded-xl bg-gray-100 shrink-0" />
                    ) : (
                      <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center shrink-0">
                        <span className="text-2xl">📦</span>
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {firstItem?.product_name || 'Pesanan'}
                            {extraItems > 0 && (
                              <span className="text-gray-500 font-normal"> +{extraItems} item lain</span>
                            )}
                          </p>
                          <p className="text-xs text-gray-500 mt-0.5">{formatDate(order.created_at)}</p>
                        </div>
                        <span className={cls}>{label}</span>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <p className="text-sm font-semibold text-gray-900">{formatPrice(order.total_amount)}</p>
                        <p className="text-xs text-accent-600 font-medium">Lihat Detail →</p>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              )
            })}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center gap-2 pt-4">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
                  className="btn-secondary px-4 py-2 text-xs disabled:opacity-40">← Sebelumnya</button>
                <span className="flex items-center px-4 text-sm text-gray-600">{page} / {totalPages}</span>
                <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                  className="btn-secondary px-4 py-2 text-xs disabled:opacity-40">Selanjutnya →</button>
              </div>
            )}
          </div>
        )}
      </main>
    </PageTransition>
  )
}
