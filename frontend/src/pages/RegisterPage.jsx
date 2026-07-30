import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import PageTransition from '../components/PageTransition'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.fullName || !form.email || !form.password) {
      setError('Semua field wajib diisi')
      return
    }
    if (form.password.length < 6) {
      setError('Password minimal 6 karakter')
      return
    }
    if (form.password !== form.confirmPassword) {
      setError('Konfirmasi password tidak cocok')
      return
    }

    setLoading(true)
    const { error } = await signUp(form.email, form.password, form.fullName)
    setLoading(false)

    if (error) {
      setError(error.message || 'Pendaftaran gagal. Email mungkin sudah terdaftar.')
    } else {
      toast.success('Akun berhasil dibuat! Silakan masuk. 🎉')
      navigate('/login')
    }
  }

  return (
    <PageTransition>
      <main className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-sm"
        >
          <div className="mb-8 text-center">
            <div className="w-10 h-10 bg-accent-600 rounded-xl flex items-center justify-center mx-auto mb-4">
              <span className="text-white font-bold text-lg">S</span>
            </div>
            <h1 className="text-xl font-semibold text-gray-900">Buat akun baru</h1>
            <p className="text-sm text-gray-500 mt-1">Sudah punya akun?{' '}
              <Link to="/login" className="text-accent-600 hover:text-accent-700 font-medium">Masuk</Link>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="card p-6 space-y-4">
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg border border-red-100"
              >
                {error}
              </motion.div>
            )}

            <div>
              <label htmlFor="fullName" className="label">Nama Lengkap</label>
              <input id="fullName" type="text" name="fullName" value={form.fullName} onChange={handleChange}
                placeholder="Nama Anda" className="input" required />
            </div>

            <div>
              <label htmlFor="email" className="label">Email</label>
              <input id="email" type="email" name="email" value={form.email} onChange={handleChange}
                placeholder="nama@email.com" className="input" autoComplete="email" required />
            </div>

            <div>
              <label htmlFor="password" className="label">Password</label>
              <input id="password" type="password" name="password" value={form.password} onChange={handleChange}
                placeholder="Min. 6 karakter" className="input" autoComplete="new-password" required />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="label">Konfirmasi Password</label>
              <input id="confirmPassword" type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange}
                placeholder="Ulangi password" className="input" autoComplete="new-password" required />
            </div>

            <motion.button
              type="submit"
              disabled={loading}
              whileTap={{ scale: 0.98 }}
              className="btn-primary w-full"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Mendaftar...
                </span>
              ) : 'Daftar Sekarang'}
            </motion.button>

            <p className="text-[11px] text-gray-400 text-center">
              Dengan mendaftar, Anda menyetujui syarat dan ketentuan kami.
            </p>
          </form>
        </motion.div>
      </main>
    </PageTransition>
  )
}
