import { Link } from 'react-router-dom';
import { BookOpen, Mail, MapPin, Phone } from 'lucide-react';

function ShopeeIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#EE4D2D"
        d="M12 2.5a3.75 3.75 0 0 0-3.75 3.75H6.1a1.6 1.6 0 0 0-1.59 1.46l-.96 10.9A2.6 2.6 0 0 0 6.14 21.5h11.72a2.6 2.6 0 0 0 2.59-2.89l-.96-10.9a1.6 1.6 0 0 0-1.59-1.46h-2.15A3.75 3.75 0 0 0 12 2.5Zm-2.25 3.75a2.25 2.25 0 0 1 4.5 0h-4.5Z"
      />
      <path
        fill="#FFFFFF"
        d="M12.1 10.05c-1.58 0-2.66.81-2.66 1.98 0 1.24 1.07 1.68 2.4 1.97 1.13.24 1.54.51 1.54 1.01 0 .54-.56.92-1.36.92-.87 0-1.52-.36-1.99-.85l-.88.96c.62.68 1.61 1.11 2.81 1.11 1.72 0 2.86-.86 2.86-2.11 0-1.22-.95-1.72-2.43-2.04-1.08-.23-1.5-.46-1.5-.97 0-.47.49-.8 1.21-.8.72 0 1.32.26 1.77.67l.84-.98a3.67 3.67 0 0 0-2.61-.87Z"
      />
    </svg>
  );
}

function TokopediaIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#03AC0E"
        d="M12 3a3.1 3.1 0 0 0-2.83 1.85H5.5A1.5 1.5 0 0 0 4 6.35V19a2.5 2.5 0 0 0 2.5 2.5h11A2.5 2.5 0 0 0 20 19V6.35a1.5 1.5 0 0 0-1.5-1.5h-3.67A3.1 3.1 0 0 0 12 3Zm0 1.5c.65 0 1.22.36 1.51.9h-3.02c.29-.54.86-.9 1.51-.9Z"
      />
      <circle cx="9.2" cy="12.2" r="2.35" fill="#FFFFFF" />
      <circle cx="14.8" cy="12.2" r="2.35" fill="#FFFFFF" />
      <circle cx="9.4" cy="12.2" r="1.05" fill="#03AC0E" />
      <circle cx="14.6" cy="12.2" r="1.05" fill="#03AC0E" />
      <path fill="#FFE01B" d="M12 13.7 10.6 15.6h2.8L12 13.7Z" />
    </svg>
  );
}

function TikTokIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#25F4EE"
        d="M14.2 3h2.35c.25 1.85 1.38 3.24 3.2 3.74v2.38a6.88 6.88 0 0 1-3.2-1.08v5.84a5.28 5.28 0 1 1-5.28-5.28c.32 0 .64.03.95.1v2.52a2.84 2.84 0 1 0 1.98 2.71V3Z"
      />
      <path
        fill="#FE2C55"
        d="M15.1 3.7h2.35c.25 1.85 1.38 3.24 3.2 3.74v2.38a6.88 6.88 0 0 1-3.2-1.08v5.84a5.28 5.28 0 1 1-5.28-5.28c.32 0 .64.03.95.1v2.52a2.84 2.84 0 1 0 1.98 2.71V3.7Z"
      />
      <path
        fill="#010101"
        d="M14.65 3.35H17c.25 1.85 1.38 3.24 3.2 3.74v2.38A6.88 6.88 0 0 1 17 8.39v5.84a5.28 5.28 0 1 1-5.28-5.28c.32 0 .64.03.95.1v2.52a2.84 2.84 0 1 0 1.98 2.71V3.35Z"
      />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-gm-border bg-gm-linen text-gm-ink-muted">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gm-forest text-white">
                <BookOpen className="h-4.5 w-4.5" />
              </span>
              <div>
                <span className="block font-serif text-lg font-semibold text-gm-ink">
                  Gerai Muslim
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-gm-ink-subtle">
                  Toko Buku Anak Islami · Depok
                </span>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-gm-ink-muted">
              Menyediakan board book balita, buku akidah dan adab anak, komik remaja, buku parenting,
              serta mainan edukasi dari 20+ penerbit resmi sejak 2015.
            </p>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-gm-ink-subtle">
              Rak Usia
            </h3>
            <ul className="mt-3.5 space-y-2 text-sm">
              <li>
                <Link to="/catalog?age=0-3%20Tahun" className="text-gm-ink hover:text-gm-forest transition">
                  0–3 Tahun
                </Link>
              </li>
              <li>
                <Link to="/catalog?age=4-6%20Tahun" className="text-gm-ink hover:text-gm-forest transition">
                  4–6 Tahun
                </Link>
              </li>
              <li>
                <Link to="/catalog?age=7-12%20Tahun" className="text-gm-ink hover:text-gm-forest transition">
                  7–12 Tahun
                </Link>
              </li>
              <li>
                <Link to="/catalog?age=13%2B%20Tahun" className="text-gm-ink hover:text-gm-forest transition">
                  13+ Tahun
                </Link>
              </li>
              <li>
                <Link to="/catalog?age=Parenting%20%26%20Umum" className="text-gm-ink hover:text-gm-forest transition">
                  Parenting
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-gm-ink-subtle">
              Jelajahi
            </h3>
            <ul className="mt-3.5 space-y-2 text-sm">
              <li>
                <Link to="/catalog" className="text-gm-ink hover:text-gm-forest transition">
                  Semua Katalog
                </Link>
              </li>
              <li>
                <Link to="/catalog?status=preorder" className="text-gm-ink hover:text-gm-forest transition">
                  Program Pre-Order
                </Link>
              </li>
              <li>
                <Link to="/catalog?status=sale" className="text-gm-ink hover:text-gm-forest transition">
                  Buku Promo
                </Link>
              </li>
              <li>
                <Link to="/track-order" className="text-gm-ink hover:text-gm-forest transition">
                  Lacak Pesanan
                </Link>
              </li>
              <li>
                <Link to="/account" className="text-gm-ink hover:text-gm-forest transition">
                  Akun Saya
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-gm-ink-subtle">
              Toko Fisik &amp; Kontak
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-gm-ink-muted">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gm-forest" />
                <span>Jl. Curugan No. 90, Tanah Baru, Kec. Beji, Kota Depok, Jawa Barat 16426</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-gm-forest" />
                <a
                  href="https://wa.me/628985000372"
                  target="_blank"
                  rel="noreferrer"
                  className="text-gm-ink hover:text-gm-forest transition"
                >
                  WhatsApp Toko: 0898-5000-372
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-gm-forest" />
                <span>gerai.muslim1@gmail.com</span>
              </li>
            </ul>
            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              <a
                href="https://shopee.co.id/gerai.muslim"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-gm-border-strong bg-gm-paper px-3 py-1.5 font-semibold text-gm-ink transition hover:border-[#EE4D2D] hover:text-[#EE4D2D]"
              >
                <ShopeeIcon className="h-4 w-4 shrink-0" />
                <span>Shopee</span>
              </a>
              <a
                href="https://www.tokopedia.com/germus/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-gm-border-strong bg-gm-paper px-3 py-1.5 font-semibold text-gm-ink transition hover:border-[#03AC0E] hover:text-[#03AC0E]"
              >
                <TokopediaIcon className="h-4 w-4 shrink-0" />
                <span>Tokopedia</span>
              </a>
              <a
                href="https://www.tiktok.com/@geraimuslimdepok"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-gm-border-strong bg-gm-paper px-3 py-1.5 font-semibold text-gm-ink transition hover:border-[#010101] hover:text-[#010101]"
              >
                <TikTokIcon className="h-4 w-4 shrink-0" />
                <span>TikTok</span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-gm-border pt-6 text-xs text-gm-ink-subtle sm:flex-row">
          <span>&copy; {new Date().getFullYear()} Gerai Muslim Depok. Seluruh hak cipta dilindungi.</span>
          <span>Jl. Curugan No. 90, Beji, Kota Depok</span>
        </div>
      </div>
    </footer>
  );
}
