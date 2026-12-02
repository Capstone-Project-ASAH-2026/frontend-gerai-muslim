import { Link } from 'react-router-dom';
import { BookOpen, Mail, MapPin, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-stone-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <BookOpen className="h-5 w-5" />
              </span>
              <span className="text-lg font-extrabold text-white">Gerai Muslim</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Ritel dan keagenan buku Islami anak, board book, buku parenting, komik remaja, dan
              mainan edukasi dari 20+ penerbit pilihan dengan pengiriman ke seluruh Indonesia.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Navigasi Cepat</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/catalog" className="hover:text-emerald-400 transition">
                  Semua Katalog Produk
                </Link>
              </li>
              <li>
                <Link to="/catalog?status=preorder" className="hover:text-emerald-400 transition">
                  Program Pre-Order (PO)
                </Link>
              </li>
              <li>
                <Link to="/catalog?status=sale" className="hover:text-emerald-400 transition">
                  Produk Diskon &amp; Promo
                </Link>
              </li>
              <li>
                <Link to="/track-order" className="hover:text-emerald-400 transition">
                  Lacak Status Pesanan &amp; Resi
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Toko &amp; Kontak</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>Jl. Curugan No. 90, Tanah Baru, Kec. Beji, Kota Depok, Jawa Barat 16426</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-emerald-400" />
                <a
                  href="https://wa.me/628985000372"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-emerald-400 transition"
                >
                  WhatsApp Admin: 0898-5000-372
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>gerai.muslim1@gmail.com</span>
              </li>
            </ul>
            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              <a
                href="https://shopee.co.id/gerai.muslim"
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-slate-800 px-2.5 py-1 hover:border-emerald-500 hover:text-white transition"
              >
                Shopee
              </a>
              <a
                href="https://www.tokopedia.com/germus/"
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-slate-800 px-2.5 py-1 hover:border-emerald-500 hover:text-white transition"
              >
                Tokopedia
              </a>
              <a
                href="https://www.tiktok.com/@geraimuslimdepok"
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-slate-800 px-2.5 py-1 hover:border-emerald-500 hover:text-white transition"
              >
                TikTok
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
          &copy; {new Date().getFullYear()} Gerai Muslim Depok — Prototype Platform E-Commerce Mandiri Tim LUMIQ (A26-CS237).
        </div>
      </div>
    </footer>
  );
}
