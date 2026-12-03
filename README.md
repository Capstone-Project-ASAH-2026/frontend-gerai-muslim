# Frontend — Gerai Muslim (`frontend-gerai-muslim`)

Antarmuka web **Storefront Pembeli** dan **Backoffice Admin** untuk platform e-commerce mandiri **Toko Buku Anak Islami Gerai Muslim** (Capstone Project Asah 2026 — Tim `A26-CS237`).

## Fitur Utama

- **Storefront ("Pustaka & Kertas"):**
  - *Broadsheet* Hero Spotlight, Slider Banner Promo `16:5`, Rak Buku berdasarkan jenjang usia (`0–3 Thn`, `4–6 Thn`, `7–12 Thn`, `Parenting`), serta Rak Pre-Order.
  - Katalog produk dengan pencarian, filter kategori/usia/penerbit/promo, dan detail produk lengkap.
  - Akun pelanggan (`/login`, `/register`, `/account`), keranjang belanja, *checkout* dengan *auto-prefill*, pelacakan status pesanan, dan panel pembayaran Midtrans Sandbox.
  - Floating widget **Tanya Kurator Buku** (terhubung via proxy backend ke `AI-Service`).
- **Backoffice Admin (`/admin`):**
  - Desain *Pustaka Backoffice* dengan sidebar terang hangat, badge antrean pesanan & stok menipis, serta *sticky topbar*.
  - Manajemen Pesanan & Resi bergaya *1-klik action-driven* (tab antrean berpenghitung, mini modal input resi, stepper visual, *Salin Alamat*, *Chat WhatsApp*).
  - CRUD Produk, Kategori, dan Banner Promo (`1600×500 px`), serta **Ekspor Laporan Excel (`.xlsx`) 2-Sheet** & **CSV Analitik 8 Kolom**.

## Tech Stack

- **React 19** + **Vite 8**
- **Tailwind CSS v4**
- **React Router DOM v7**
- **Lucide React**

## Cara Menjalankan di Lokal

```bash
npm install
npm run dev
```

Secara bawaan Vite mem-proxy `/api` dan `/uploads` ke `http://localhost:5000` (`backend-gerai-muslim`). Anda dapat mengarahkan target proxy secara opsional melalui variabel lingkungan `VITE_API_PROXY_TARGET`:

```bash
# PowerShell
$env:VITE_API_PROXY_TARGET="http://localhost:5000"
npm run dev
```

## Build Produksi

```bash
npm run build
```

Hasil kompilasi statis tersedia di direktori `dist/`.
