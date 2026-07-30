import { motion } from 'framer-motion'

const CATEGORY_ITEMS = [
  { name: 'Fashion', icon: '👔', bg: 'bg-indigo-50 text-indigo-600', badge: 'Diskon' },
  { name: 'Elektronik', icon: '💻', bg: 'bg-blue-50 text-blue-600', badge: 'Populer' },
  { name: 'Gadget', icon: '📱', bg: 'bg-emerald-50 text-emerald-600', badge: 'Baru' },
  { name: 'Aksesoris', icon: '⌚', bg: 'bg-amber-50 text-amber-600', badge: '' },
  { name: 'Olahraga', icon: '⚽', bg: 'bg-rose-50 text-rose-600', badge: '' },
  { name: 'Home Living', icon: '🏠', bg: 'bg-teal-50 text-teal-600', badge: '' },
]

export default function CategoryGrid({ selectedCategory, onSelectCategory }) {
  return (
    <section className="mb-10">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
          <span>🏷️</span> Kategori Pilihan
        </h2>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
        {CATEGORY_ITEMS.map((item) => {
          const isSelected = selectedCategory === item.name
          return (
            <motion.button
              key={item.name}
              whileTap={{ scale: 0.95 }}
              onClick={() => onSelectCategory(isSelected ? '' : item.name)}
              className={`relative p-3 rounded-2xl border transition-all duration-200 flex flex-col items-center justify-center gap-2 group text-center ${
                isSelected
                  ? 'bg-accent-600 text-white border-accent-600 shadow-md scale-105'
                  : 'bg-white text-gray-700 border-gray-100 hover:border-accent-200 hover:shadow-card'
              }`}
            >
              {item.badge && !isSelected && (
                <span className="absolute -top-2 -right-1 text-[9px] font-bold bg-red-500 text-white px-1.5 py-0.5 rounded-full shadow-sm">
                  {item.badge}
                </span>
              )}

              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl transition-transform duration-200 group-hover:scale-110 ${
                  isSelected ? 'bg-white/20' : item.bg
                }`}
              >
                {item.icon}
              </div>

              <span className="text-xs font-semibold truncate max-w-full">{item.name}</span>
            </motion.button>
          )
        })}
      </div>
    </section>
  )
}
