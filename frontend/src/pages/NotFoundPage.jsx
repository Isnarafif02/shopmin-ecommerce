import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import PageTransition from '../components/PageTransition'

export default function NotFoundPage() {
  return (
    <PageTransition>
      <main className="container-app py-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <p className="text-8xl font-bold text-gray-100 mb-4">404</p>
          <h1 className="text-xl font-semibold text-gray-900 mb-2">Halaman Tidak Ditemukan</h1>
          <p className="text-sm text-gray-500 mb-8">
            Halaman yang Anda cari tidak ada atau telah dipindahkan.
          </p>
          <Link to="/" className="btn-primary">
            Kembali ke Beranda
          </Link>
        </motion.div>
      </main>
    </PageTransition>
  )
}
