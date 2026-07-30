// Format price to IDR currency
export const formatPrice = (price) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(price)

// Format date to Indonesian locale
export const formatDate = (dateString) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// Map order status to badge class and label
export const getStatusBadge = (status) => {
  const map = {
    pending:          { cls: 'badge-pending',    label: 'Menunggu' },
    waiting_payment:  { cls: 'badge-waiting',    label: 'Bayar Sekarang' },
    paid:             { cls: 'badge-paid',        label: 'Dibayar' },
    processing:       { cls: 'badge-processing', label: 'Diproses' },
    shipped:          { cls: 'badge-shipped',     label: 'Dikirim' },
    delivered:        { cls: 'badge-delivered',   label: 'Diterima' },
    cancelled:        { cls: 'badge-cancelled',   label: 'Dibatalkan' },
    failed:           { cls: 'badge-failed',      label: 'Gagal' },
  }
  return map[status] || { cls: 'badge-pending', label: status }
}

// Truncate string to n characters
export const truncate = (str, n) =>
  str && str.length > n ? str.substring(0, n) + '…' : str
