import { Link } from 'react-router-dom';
import { BookOpen, Mail, MapPin, Phone } from 'lucide-react';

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
                className="rounded-sm border border-gm-border-strong bg-gm-paper px-2.5 py-1 font-medium text-gm-ink hover:border-gm-forest hover:text-gm-forest transition"
              >
                Shopee
              </a>
              <a
                href="https://www.tokopedia.com/germus/"
                target="_blank"
                rel="noreferrer"
                className="rounded-sm border border-gm-border-strong bg-gm-paper px-2.5 py-1 font-medium text-gm-ink hover:border-gm-forest hover:text-gm-forest transition"
              >
                Tokopedia
              </a>
              <a
                href="https://www.tiktok.com/@geraimuslimdepok"
                target="_blank"
                rel="noreferrer"
                className="rounded-sm border border-gm-border-strong bg-gm-paper px-2.5 py-1 font-medium text-gm-ink hover:border-gm-forest hover:text-gm-forest transition"
              >
                TikTok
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
