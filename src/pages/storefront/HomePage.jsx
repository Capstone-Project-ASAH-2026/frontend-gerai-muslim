import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Users } from 'lucide-react';
import AlertBanner from '../../components/common/AlertBanner.jsx';
import PromoBannerCarousel from '../../components/storefront/PromoBannerCarousel.jsx';
import HeroSpotlight from '../../components/storefront/HeroSpotlight.jsx';
import InteractiveAgeShelf from '../../components/storefront/InteractiveAgeShelf.jsx';
import PreorderShelf from '../../components/storefront/PreorderShelf.jsx';
import { fetchBanners, fetchCategories, fetchProducts } from '../../services/api.js';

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
  const [preorderProducts, setPreorderProducts] = useState([]);
  const [promoProducts, setPromoProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    document.title = 'Gerai Muslim — Toko Buku Anak Islami & Edukasi';
    let mounted = true;

    async function loadHome() {
      setLoading(true);
      setApiError('');
      try {
        const [bannerData, categoryData, featuredRes, preorderRes, promoRes] = await Promise.all([
          fetchBanners(),
          fetchCategories(),
          fetchProducts({ featured: 'true', limit: 8 }),
          fetchProducts({ status: 'preorder', limit: 8 }),
          fetchProducts({ status: 'sale', limit: 4 }),
        ]);

        if (!mounted) return;
        setBanners(bannerData);
        setCategories(categoryData);
        setFeaturedProducts(featuredRes.data || []);
        setPreorderProducts(preorderRes.data || []);
        setPromoProducts(promoRes.data || []);
      } catch (error) {
        if (!mounted) return;
        setApiError(error.message || 'Gagal memuat katalog dari server');
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadHome();
    return () => {
      mounted = false;
    };
  }, []);

  const primaryBanner = banners[0] || null;
  const featuredBook = featuredProducts[0] || preorderProducts[0] || promoProducts[0] || null;
  const preorderBook = preorderProducts[0] || null;
  const promoBook = promoProducts[0] || featuredProducts.find((p) => p.discount_price) || null;

  return (
    <div className="bg-gm-paper text-gm-ink">
      {/* Banner Promo Upload Admin */}
      <PromoBannerCarousel banners={banners} loading={loading} />

      {/* Zona 1: Asymmetric Broadsheet Hero & Book Spotlight (65% / 35%) */}
      <HeroSpotlight
        banner={primaryBanner}
        featuredBook={featuredBook}
        preorderBook={preorderBook}
        promoBook={promoBook}
        loading={loading}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {apiError && (
          <div className="mt-6">
            <AlertBanner
              type="warning"
              title="Katalog sedang disiapkan"
              message="Daftar buku belum dapat dimuat saat ini. Coba muat ulang halaman beberapa saat lagi atau hubungi admin toko."
            />
          </div>
        )}

        {/* Zona 2: Rak Interaktif Berdasarkan Tahap Usia Anak */}
        <InteractiveAgeShelf initialProducts={featuredProducts} parentLoading={loading} />

        {/* Zona 3: Dual-Editorial Feature Band (50% / 50% Kontras) */}
        <section className="py-12 lg:py-16" aria-label="Kurasi Keluarga & Kemitraan">
          <div className="grid grid-cols-1 overflow-hidden rounded-lg border border-gm-border lg:grid-cols-2">
            {/* Blok Kiri — Tema Perpustakaan Rumah */}
            <div className="flex flex-col justify-between bg-gm-forest p-8 text-gm-paper sm:p-10">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-gm-paper/75">
                  Koleksi Keluarga
                </p>
                <h2 className="mt-2 font-serif text-2xl font-semibold leading-snug text-white sm:text-3xl">
                  Membangun Perpustakaan Pertama Anak di Rumah
                </h2>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-gm-paper/85">
                  Mulai kebiasaan membaca sejak bayi dengan board book tahan sobek, cerita adab
                  harian sebelum tidur, hingga alat bantu bermain Montessori.
                </p>
              </div>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link
                  to="/catalog?age=0-3%20Tahun"
                  className="inline-flex items-center gap-2 rounded-lg bg-gm-paper px-4 py-2.5 text-sm font-semibold text-gm-forest transition hover:bg-gm-linen"
                >
                  Lihat Koleksi Balita (0–3 Thn)
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/catalog?age=4-6%20Tahun"
                  className="text-sm font-semibold text-gm-paper underline decoration-gm-paper/40 underline-offset-4 hover:decoration-white"
                >
                  Usia PAUD &amp; TK &rarr;
                </Link>
              </div>
            </div>

            {/* Blok Kanan — Pengadaan Sekolah & Reseller */}
            <div className="flex flex-col justify-between border-t border-gm-border bg-gm-ochre-soft p-8 text-gm-ink sm:p-10 lg:border-l lg:border-t-0">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-gm-ochre">
                  <Users className="h-3.5 w-3.5" />
                  Kemitraan &amp; Pengadaan
                </p>
                <h2 className="mt-2 font-serif text-2xl font-semibold leading-snug text-gm-ink sm:text-3xl">
                  Pengadaan Sekolah Islam, TK/PAUD &amp; Program Reseller
                </h2>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-gm-ink-muted">
                  Melayani pengadaan perpustakaan sekolah, TPA, komunitas parenting, serta
                  pendaftaran reseller dan marketer dengan harga khusus mitra.
                </p>
              </div>
              <div className="mt-7">
                <a
                  href="https://wa.me/628985000372?text=Assalamualaikum%20Admin%20Gerai%20Muslim%2C%20saya%20ingin%20bertanya%20tentang%20pembelian%20sekolah%20atau%20reseller."
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-gm-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-gm-forest"
                >
                  Hubungi Admin Kemitraan
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Zona 4: Rak Gulir Horizontal Pre-Order */}
        <PreorderShelf products={preorderProducts} loading={loading} />

        {/* Zona 5: Indeks Daftar Isi Kategori & Direktori Penerbit + Toko Depok */}
        <section className="py-12 lg:py-16" aria-labelledby="index-heading">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Kiri: Indeks Kategori Bergaya Daftar Isi Buku Cetak */}
            <div className="lg:col-span-7">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-gm-ink-subtle">
                    Indeks Rak Buku
                  </p>
                  <h2 id="index-heading" className="mt-1 font-serif text-2xl font-semibold text-gm-ink">
                    Telusuri Berdasarkan Kategori
                  </h2>
                </div>
                <Link to="/catalog" className="text-xs font-semibold text-gm-forest hover:underline">
                  Semua katalog &rarr;
                </Link>
              </div>

              {loading ? (
                <div className="mt-5 space-y-2.5">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div key={idx} className="h-12 animate-pulse rounded-sm bg-gm-linen" />
                  ))}
                </div>
              ) : categories.length > 0 ? (
                <ul className="mt-5 divide-y divide-gm-border border-b border-t border-gm-border">
                  {categories.map((cat) => (
                    <li key={cat.id}>
                      <Link
                        to={`/catalog?category=${encodeURIComponent(cat.slug)}`}
                        className="group flex items-center justify-between gap-4 py-3.5 transition hover:bg-gm-linen/50 sm:px-2"
                      >
                        <div className="min-w-0">
                          <span className="text-[15px] font-semibold text-gm-ink group-hover:text-gm-forest">
                            {cat.name}
                          </span>
                          {cat.description && (
                            <p className="mt-0.5 line-clamp-1 text-xs text-gm-ink-muted">
                              {cat.description}
                            </p>
                          )}
                        </div>
                        <span className="font-mono tabular-nums shrink-0 text-xs font-medium text-gm-ink-subtle group-hover:text-gm-forest">
                          {cat.product_count} judul &rarr;
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-5 text-sm text-gm-ink-muted">
                  Daftar kategori tersedia pada halaman Katalog.
                </p>
              )}
            </div>

            {/* Kanan: Direktori Penerbit & Catatan Toko Fisik */}
            <div className="space-y-8 lg:col-span-5 lg:border-l lg:border-gm-border lg:pl-8">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-gm-ink-subtle">
                  Direktori Penerbit Resmi
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-gm-ink-muted">
                  Semua buku bersumber langsung dari penerbit dan distributor resmi:
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {PUBLISHERS.map((pub) => (
                    <Link
                      key={pub}
                      to={`/catalog?publisher=${encodeURIComponent(pub)}`}
                      className="rounded-sm border border-gm-border bg-gm-surface px-3 py-1.5 text-xs font-medium text-gm-ink transition hover:border-gm-forest hover:bg-gm-forest-soft hover:text-gm-forest"
                    >
                      {pub}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-gm-border bg-gm-linen/75 p-5">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4.5 w-4.5 shrink-0 text-gm-forest" />
                  <div>
                    <p className="font-serif text-base font-semibold text-gm-ink">
                      Toko Fisik Gerai Muslim Depok (Sejak 2015)
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-gm-ink-muted">
                      Jl. Curugan No. 90, Tanah Baru, Kec. Beji, Kota Depok, Jawa Barat 16426.
                      Pembayaran pesanan online terkonfirmasi otomatis via QRIS dan Virtual Account.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
