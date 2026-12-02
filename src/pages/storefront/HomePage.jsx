import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookMarked,
  CheckCircle2,
  CreditCard,
  MapPin,
  Sparkles,
  Users,
} from 'lucide-react';
import AlertBanner from '../../components/common/AlertBanner.jsx';
import ProductCard from '../../components/storefront/ProductCard.jsx';
import { fetchBanners, fetchCategories, fetchProducts } from '../../services/api.js';
import { AGE_RANGES } from '../../utils/formatters.js';

const TRUST_HIGHLIGHTS = [
  {
    icon: Award,
    title: '10+ Tahun Terpercaya',
    desc: 'Rating 5.0 (3,8RB+ penilaian) & mitra resmi 20+ penerbit buku Islami anak.',
  },
  {
    icon: CreditCard,
    title: 'Pembayaran Otomatis',
    desc: 'Verifikasi langsung melalui Payment Gateway tanpa isi form transfer manual.',
  },
  {
    icon: BookMarked,
    title: 'Filter Sesuai Usia Anak',
    desc: 'Temukan buku tauhid, adab, sirah, dan mainan edukasi tepat untuk tumbuh kembang anak.',
  },
  {
    icon: MapPin,
    title: 'Toko Fisik Jelas',
    desc: 'Jl. Curugan No. 90, Tanah Baru, Beji, Depok — kirim aman ke seluruh Indonesia.',
  },
];

const PUBLISHERS = [
  'Ahlan',
  'Namla',
  'Pinisi Samudra Ilmu',
  'PQS',
  'Abunnada',
  'El Hana',
  'Maalik Kids',
  'At Tuqa',
  'GTS Grow The Seed',
  'Erlangga',
];

export default function HomePage() {
  const [banners, setBanners] = useState([]);
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    document.title = 'Gerai Muslim — Toko Buku Islami Anak & Mainan Edukasi';
    let mounted = true;

    async function loadHome() {
      setLoading(true);
      setApiError('');
      try {
        const [bannerData, categoryData, productRes] = await Promise.all([
          fetchBanners(),
          fetchCategories(),
          fetchProducts({ featured: 'true', limit: 8 }),
        ]);

        if (!mounted) return;
        setBanners(bannerData);
        setCategories(categoryData);
        setFeaturedProducts(productRes.data || []);
      } catch (error) {
        if (!mounted) return;
        setApiError(error.message || 'Gagal memuat data katalog dari server');
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadHome();
    return () => {
      mounted = false;
    };
  }, []);

  const primaryBanner = banners[0];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700/70 px-3 py-1 text-xs font-semibold text-emerald-100 ring-1 ring-emerald-500/40">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                Gerai Muslim Official Store · Depok
              </span>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl leading-tight">
                {primaryBanner?.title ||
                  'Koleksi Buku Islami Anak & Mainan Edukasi Terpercaya'}
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-emerald-100">
                {primaryBanner?.subtitle ||
                  'Belanja buku tauhid, adab, sirah, board book, dan mainan edukasi dari 20+ penerbit pilihan. Filter mudah sesuai usia anak dan pembayaran otomatis tanpa konfirmasi manual.'}
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to={primaryBanner?.target_url || '/catalog'}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-slate-950 shadow-sm transition hover:bg-amber-300"
                >
                  Jelajahi Katalog
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/catalog?status=preorder"
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/50 bg-emerald-950/30 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-950/60"
                >
                  Lihat Program Pre-Order
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-emerald-700/60 bg-white/10 p-6 backdrop-blur-sm">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Kenapa Belanja di Website Gerai Muslim?
                </p>
                <ul className="mt-4 space-y-3 text-sm text-emerald-50">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                    <span>Pilih buku lebih cepat dengan filter rentang usia 0–13+ tahun &amp; Parenting.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                    <span>Status Ready Stock &amp; estimasi Pre-Order tampil transparan di tiap produk.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                    <span>Pembayaran terverifikasi otomatis tanpa isi formulir transfer manual.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {apiError && (
          <div className="mt-6">
            <AlertBanner
              type="warning"
              title="Katalog belum dapat dimuat dari database"
              message={`${apiError} Setelah DATABASE_URL pada backend/.env diisi dan db:setup dijalankan, data katalog akan tampil otomatis.`}
            />
          </div>
        )}

        {/* Filter Cepat Berdasarkan Usia Anak */}
        <section className="mt-10" aria-labelledby="usia-heading">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 id="usia-heading" className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                Pilih Berdasarkan Usia Anak
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Temukan bacaan dan mainan edukasi yang tepat sesuai tahapan tumbuh kembang buah hati.
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {AGE_RANGES.map((age) => (
              <Link
                key={age.value}
                to={`/catalog?age=${encodeURIComponent(age.value)}`}
                className="group rounded-2xl border border-stone-200 bg-white p-4 shadow-xs transition hover:border-emerald-400 hover:bg-emerald-50/40"
              >
                <span className="inline-block rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800 group-hover:bg-emerald-700 group-hover:text-white transition">
                  {age.label}
                </span>
                <p className="mt-2.5 text-sm font-bold text-slate-900">{age.subtitle}</p>
                <p className="mt-0.5 text-xs text-slate-500">Lihat rekomendasi &rarr;</p>
              </Link>
            ))}
          </div>
        </section>

        {/* Kategori Pilihan */}
        <section className="mt-12" aria-labelledby="kategori-heading">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 id="kategori-heading" className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                Kategori Buku &amp; Edukasi
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Kategori tertata rapi tanpa duplikasi agar pencarian lebih nyaman.
              </p>
            </div>
            <Link to="/catalog" className="text-sm font-bold text-emerald-700 hover:text-emerald-800">
              Semua Katalog &rarr;
            </Link>
          </div>

          {loading ? (
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="h-24 animate-pulse rounded-2xl bg-stone-200" />
              ))}
            </div>
          ) : categories.length > 0 ? (
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/catalog?category=${encodeURIComponent(cat.slug)}`}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-4 transition hover:border-emerald-400 hover:shadow-xs"
                >
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{cat.name}</h3>
                    {cat.description && (
                      <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">{cat.description}</p>
                    )}
                  </div>
                  <span className="shrink-0 rounded-full bg-stone-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                    {cat.product_count} produk
                  </span>
                </Link>
              ))}
            </div>
          ) : null}
        </section>

        {/* Produk Pilihan */}
        <section className="mt-12" aria-labelledby="unggulan-heading">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 id="unggulan-heading" className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                Produk Pilihan &amp; Promo Terbaru
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Buku anak favorit, board book balita, mainan Montessori, hingga seri Pre-Order terbaru.
              </p>
            </div>
            <Link to="/catalog" className="text-sm font-bold text-emerald-700 hover:text-emerald-800">
              Lihat Semua &rarr;
            </Link>
          </div>

          {loading ? (
            <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="h-80 animate-pulse rounded-2xl bg-stone-200" />
              ))}
            </div>
          ) : featuredProducts.length > 0 ? (
            <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : !apiError ? (
            <p className="mt-5 text-sm text-slate-500">Belum ada produk unggulan yang ditandai aktif.</p>
          ) : null}
        </section>

        {/* Trust Bar & Mitra Penerbit */}
        <section className="mt-14 rounded-3xl border border-stone-200 bg-white p-6 sm:p-8" aria-labelledby="trust-heading">
          <h2 id="trust-heading" className="text-xl font-extrabold text-slate-900">
            Keunggulan &amp; Mitra Penerbit Resmi
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {TRUST_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-7 border-t border-stone-200 pt-5">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Mitra Penerbit &amp; Produsen Pilihan
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {PUBLISHERS.map((pub) => (
                <Link
                  key={pub}
                  to={`/catalog?publisher=${encodeURIComponent(pub)}`}
                  className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs font-semibold text-slate-700 transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800"
                >
                  {pub}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Kemitraan Sekolah & Reseller */}
        <section className="mt-10 rounded-3xl bg-amber-50 border border-amber-200 p-6 sm:p-8">
          <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800">
                <Users className="h-4 w-4" />
                Kemitraan Sekolah Islam, TK/PAUD &amp; Reseller
              </div>
              <h2 className="mt-2 text-xl font-extrabold text-slate-900">
                Pengadaan Perpustakaan Sekolah &amp; Program Reseller Gerai Muslim
              </h2>
              <p className="mt-2 text-sm text-slate-700">
                Tersedia skema Reseller, Marketer, dan paket pengadaan buku untuk TK/PAUD, SD Islam,
                TPA, serta komunitas parenting dengan dukungan informasi produk dan diskon khusus mitra.
              </p>
            </div>
            <a
              href="https://wa.me/628985000372?text=Assalamualaikum%20Admin%20Gerai%20Muslim%2C%20saya%20ingin%20bertanya%20tentang%20pembelian%20sekolah%20atau%20reseller."
              target="_blank"
              rel="noreferrer"
              className="shrink-0 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800"
            >
              Hubungi Admin Kemitraan
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
