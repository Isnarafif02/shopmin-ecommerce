import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'

const BANNERS = [
  {
    id: 1,
    title: 'SUPER SHOPPING DAY 8.8',
    subtitle: 'Diskon Spesial Hingga 70% + Gratis Ongkir Rp0',
    tag: 'PROMO HARI INI',
    tagColor: 'bg-red-500',
    bgGradient: 'from-accent-600 via-indigo-600 to-purple-700',
    ctaText: 'Belanja Sekarang',
    ctaLink: '/',
    image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=800',
  },
  {
    id: 2,
    title: 'GADGET & ELEKTRONIK FAIR',
    subtitle: 'Cashback Hingga Rp 1.000.000 + Cicilan 0%',
    tag: 'ELECTRONICS FEST',
    tagColor: 'bg-blue-500',
    bgGradient: 'from-blue-600 via-cyan-600 to-teal-700',
    ctaText: 'Cek Promo Gadget',
    ctaLink: '/',
    image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800',
  },
  {
    id: 3,
    title: 'FASHION STYLE WEEK',
    subtitle: 'Koleksi Minimalis Kekinian & Buy 1 Get 1 Free',
    tag: 'NEW ARRIVALS',
    tagColor: 'bg-emerald-500',
    bgGradient: 'from-slate-800 via-slate-900 to-accent-950',
    ctaText: 'Lihat Koleksi',
    ctaLink: '/',
    image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800',
  },
]

export default function HeroBanner() {
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % BANNERS.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="relative overflow-hidden rounded-2xl shadow-lg mb-8">
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
          className={`bg-gradient-to-r ${BANNERS[current].bgGradient} text-white p-6 sm:p-10 min-h-[220px] sm:min-h-[280px] flex flex-col justify-between relative overflow-hidden`}
        >
          {/* Background Image overlay */}
          <div className="absolute right-0 top-0 bottom-0 w-1/2 opacity-20 sm:opacity-35 pointer-events-none overflow-hidden hidden sm:block">
            <img
              src={BANNERS[current].image}
              alt="Promo banner"
              className="w-full h-full object-cover object-center transform scale-110 blur-[1px]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black/30" />
          </div>

          {/* Banner Tag */}
          <div>
            <span className={`inline-block text-[10px] sm:text-xs font-bold tracking-wider px-3 py-1 rounded-full text-white uppercase ${BANNERS[current].tagColor} shadow-sm mb-3`}>
              {BANNERS[current].tag}
            </span>

            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight max-w-lg leading-tight drop-shadow-sm">
              {BANNERS[current].title}
            </h2>

            <p className="text-xs sm:text-sm text-white/90 font-medium max-w-md mt-2 leading-relaxed">
              {BANNERS[current].subtitle}
            </p>
          </div>

          {/* CTA Button & Indicators */}
          <div className="flex items-center justify-between mt-6 pt-2">
            <Link
              to={BANNERS[current].ctaLink}
              className="inline-flex items-center gap-2 bg-white text-gray-900 font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl hover:bg-gray-100 transition-transform active:scale-95 shadow-md"
            >
              {BANNERS[current].ctaText}
              <span>→</span>
            </Link>

            {/* Slider Dots */}
            <div className="flex items-center gap-1.5 z-10">
              {BANNERS.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrent(idx)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    current === idx ? 'w-6 bg-white' : 'w-2 bg-white/40 hover:bg-white/70'
                  }`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
