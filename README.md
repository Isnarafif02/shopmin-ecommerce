# ShopMin — E-Commerce Full Stack Application

Aplikasi e-commerce full-stack dengan React (Vite) + Tailwind CSS + Framer Motion di frontend, Node.js + Express di backend, Supabase sebagai database & autentikasi, dan Midtrans Snap sebagai payment gateway.

---

## Tech Stack

| Layer | Teknologi |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, Framer Motion |
| Backend | Node.js, Express.js |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth (JWT) |
| Payment | Midtrans Snap (Sandbox) |
| API Testing | Postman Collection |

---

## Struktur Project

```
Latihan Coding Collective/
├── backend/                    # Express.js API server
│   ├── src/
│   │   ├── config/             # Supabase & Midtrans config
│   │   ├── controllers/        # Route handlers
│   │   ├── middleware/         # Auth middleware
│   │   └── routes/             # Express routes
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── frontend/                   # React + Vite app
│   ├── src/
│   │   ├── components/         # Reusable components
│   │   ├── context/            # AuthContext, CartContext
│   │   ├── lib/                # Supabase client, Axios
│   │   ├── pages/              # Page components
│   │   └── utils/              # Helper functions
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.js
│   ├── .env.example
│   └── package.json
├── database/
│   └── schema.sql              # Supabase SQL schema + seed data
├── postman/
│   └── ecommerce-api.json      # Postman Collection
└── README.md
```

---

## Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0
- Akun [Supabase](https://supabase.com) (gratis)
- Akun [Midtrans Sandbox](https://sandbox.midtrans.com) (gratis)
- (Opsional) [ngrok](https://ngrok.com) untuk testing webhook lokal

---

## Setup Database (Supabase)

1. Buat project baru di [Supabase Dashboard](https://app.supabase.com)
2. Buka **SQL Editor** di sidebar
3. Copy seluruh isi file `database/schema.sql` dan jalankan
4. Semua tabel, RLS policies, triggers, dan seed data akan dibuat otomatis

### Jadikan User sebagai Admin

Setelah mendaftar via frontend, jalankan query berikut di SQL Editor Supabase:

```sql
-- Ganti 'email@example.com' dengan email admin Anda
UPDATE public.user_profiles
SET role = 'admin'
WHERE id = (
  SELECT id FROM auth.users WHERE email = 'email@example.com'
);
```

---

## Environment Variables

### Backend (`backend/.env`)

```env
# Server
PORT=5000
NODE_ENV=development

# Supabase
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...

# Midtrans (Sandbox)
MIDTRANS_SERVER_KEY=SB-Mid-server-xxxxxxxxxxxxxxxxxxxx
MIDTRANS_CLIENT_KEY=SB-Mid-client-xxxxxxxxxxxxxxxxxxxx
MIDTRANS_IS_PRODUCTION=false

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173
```

**Cara mendapatkan Supabase keys:**
- Buka Project → Settings → API
- Copy `Project URL` → `SUPABASE_URL`
- Copy `anon public` → `SUPABASE_ANON_KEY`
- Copy `service_role secret` → `SUPABASE_SERVICE_ROLE_KEY`

**Cara mendapatkan Midtrans keys:**
- Login ke [Midtrans Sandbox Dashboard](https://dashboard.sandbox.midtrans.com)
- Settings → Access Keys
- Copy `Server Key` dan `Client Key`

### Frontend (`frontend/.env`)

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...
VITE_API_URL=http://localhost:5000
VITE_MIDTRANS_CLIENT_KEY=SB-Mid-client-xxxxxxxxxxxxxxxxxxxx
```

---

## Instalasi & Menjalankan Project

### 1. Clone / masuk ke folder project

```bash
cd "Latihan Coding Collective"
```

### 2. Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Salin dan isi environment variables
copy .env.example .env
# Edit .env dengan credentials Supabase & Midtrans

# Jalankan server development
npm run dev
```

Backend akan berjalan di: `http://localhost:5000`

### 3. Setup Frontend

```bash
cd frontend

# Install dependencies
npm install

# Salin dan isi environment variables
copy .env.example .env
# Edit .env dengan credentials Supabase & Midtrans Client Key

# Jalankan development server
npm run dev
```

Frontend akan berjalan di: `http://localhost:5173`

---

## API Endpoints

| Method | Endpoint | Auth | Deskripsi |
|--------|----------|------|-----------|
| GET | `/health` | — | Health check |
| GET | `/api/products` | Public | List produk (dengan filter & pagination) |
| GET | `/api/products/categories` | Public | Daftar kategori |
| GET | `/api/products/:id` | Public | Detail produk |
| POST | `/api/orders` | User | Buat order baru |
| GET | `/api/orders/history` | User | Riwayat order |
| GET | `/api/orders/:id` | User | Detail order |
| POST | `/api/checkout` | User | Buat Midtrans Snap token |
| POST | `/api/webhooks/midtrans` | Public | Notifikasi payment |
| GET | `/api/profile` | User | Profil user |
| PUT | `/api/profile` | User | Update profil |
| GET | `/api/admin/dashboard` | Admin | Statistik dashboard |
| GET | `/api/admin/products` | Admin | List semua produk |
| POST | `/api/admin/products` | Admin | Tambah produk |
| PUT | `/api/admin/products/:id` | Admin | Update produk |
| DELETE | `/api/admin/products/:id` | Admin | Nonaktifkan produk |
| GET | `/api/admin/orders` | Admin | List semua order |

---

## Testing dengan Postman

1. Buka Postman
2. Klik **Import** → pilih file `postman/ecommerce-api.json`
3. Collection **ShopMin E-Commerce API** akan muncul
4. Set **Collection Variables**:
   - `base_url`: `http://localhost:5000`
   - `auth_token`: JWT access token user biasa (ambil dari Supabase Auth setelah login)
   - `admin_token`: JWT access token user admin

### Cara mendapatkan token untuk Postman

Setelah login di frontend, buka browser DevTools → Application → Local Storage →
cari key yang mengandung `supabase` → copy nilai `access_token`.

---

## Testing Webhook Midtrans (Lokal)

Untuk menerima notifikasi dari Midtrans di lokal, gunakan **ngrok**:

```bash
# Install ngrok (https://ngrok.com)
# Lalu jalankan:
ngrok http 5000
```

Salin URL dari ngrok (contoh: `https://abc123.ngrok.io`)

Di [Midtrans Sandbox Dashboard](https://dashboard.sandbox.midtrans.com):
1. Settings → Configuration
2. Set **Payment Notification URL**: `https://abc123.ngrok.io/api/webhooks/midtrans`
3. Simpan perubahan

Sekarang setiap transaksi sandbox akan mengirim notifikasi ke server lokal Anda.

---

## Fitur Lengkap

- ✅ **Homepage** — Grid produk dengan skeleton loading, filter kategori, pencarian, paginasi
- ✅ **Detail Produk** — Gambar, deskripsi, quantity selector, stok badge
- ✅ **Keranjang Belanja** — Add/remove/update quantity, persisten di localStorage
- ✅ **Register & Login** — Via Supabase Auth (JWT)
- ✅ **Checkout** — Form pengiriman + Midtrans Snap popup
- ✅ **Riwayat Pesanan** — List dengan status badge dan thumbnail
- ✅ **Detail Pesanan** — Info transaksi, item, alamat pengiriman
- ✅ **Webhook Handler** — Auto-update status order + restore stok jika batal
- ✅ **Admin Dashboard** — Statistik, recent orders, low stock alert
- ✅ **Admin Products** — CRUD produk dengan modal, search, pagination
- ✅ **Animasi** — Page transitions, hover effects, skeleton loading, animated badges
- ✅ **Responsive** — Mobile-first design

---

## Skema Database

```
auth.users (Supabase managed)
    │
    ▼
user_profiles (id, full_name, phone, address, role, ...)
    │
    ├── orders (id, user_id, total_amount, status, midtrans_order_id, ...)
    │       │
    │       ├── order_items (id, order_id, product_id, quantity, price, ...)
    │       │
    │       └── transactions (id, order_id, payment_status, payment_method, paid_at, ...)
    │
products (id, name, description, price, stock, image_url, category, is_active, ...)
```

---

## Troubleshooting

| Problem | Solusi |
|---------|--------|
| `Missing Supabase env vars` | Pastikan file `.env` sudah dibuat dan terisi |
| CORS error di browser | Pastikan `FRONTEND_URL` di backend `.env` sesuai |
| Midtrans popup tidak muncul | Pastikan `VITE_MIDTRANS_CLIENT_KEY` benar dan `index.html` sudah load Snap.js |
| Webhook tidak diterima | Gunakan ngrok dan set URL di Midtrans Dashboard |
| RLS error di Supabase | Pastikan schema.sql sudah dijalankan lengkap termasuk policies |
| User tidak bisa akses admin | Jalankan query UPDATE di SQL Editor untuk set role = 'admin' |

---

## Lisensi

MIT License — bebas digunakan dan dimodifikasi.
