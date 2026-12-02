import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, BookMarked, CreditCard, MapPin, Users } from 'lucide-react';
import AlertBanner from '../../components/common/AlertBanner.jsx';
import ProductCard from '../../components/storefront/ProductCard.jsx';
import { fetchBanners, fetchCategories, fetchProducts } from '../../services/api.js';
import { AGE_RANGES, formatRupiah } from '../../utils/formatters.js';

const AGE_DESCRIPTIONS = {
  '0-3 Tahun': 'Board book tahan sobek & pengenalan kata pertama',
  '4-6 Tahun': 'Cerita adab harian, doa pendek, dan kisah nabi bergambar',
  '7-12 Tahun': 'Sirah Nabawiyah, akidah anak SD, dan komik edukasi',
  '13+ Tahun': 'Novel remaja Islami, sejarah peradaban, dan adab bergaul',
  'Parenting & Umum': 'Panduan pengasuhan keluarga, guru TPA, dan orang tua',
};

const STORE_HIGHLIGHTS = [
  {
    icon: Award,
    title: 'Berdiri sejak 2015 di Depok',
    desc: 'Bermitra langsung dengan 20+ penerbit resmi buku anak Islami dan produsen alat edukasi.',
  },
  {
    icon: CreditCard,
    title: 'Pembayaran Terkonfirmasi Otomatis',
    desc: 'Status pesanan terhubung langsung dengan QRIS dan transfer virtual tanpa kirim bukti manual.',
  },
  {
    icon: BookMarked,
    title: 'Kurasi Berdasarkan Usia Anak',
    desc: 'Setiap judul dikelompokkan dari rentang bayi 0 tahun hingga bacaan parenting orang tua.',
  },
  {
    icon: MapPin,
    title: 'Toko Fisik di Beji, Depok',
    desc: 'Jl. Curugan No. 90, Tanah Baru, Beji — melayani pengiriman aman ke seluruh Indonesia.',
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
    document.title = 'Gerai Muslim — Toko Buku Anak Islami & Edukasi';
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

  const primaryBanner = banners[0];
  const shelfHighlights = featuredProducts.slice(0, 3);

  return (
    <div className="bg-gm-paper text-gm-ink">
      {/* Hero Editorial Paper-First */}
      <section className="border-b border-gm-border bg-gm-paper">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-gm-ink-subtle">
                Beji, Depok · Mitra 20+ Penerbit Buku Islami
              </p>
              <h1 className="mt-3 font-serif text-3xl font-semibold leading-[1.12] tracking-[-0.02em] text-gm-ink sm:text-4xl lg:text-[3.1rem]">
                {primaryBanner?.title || 'Bacaan Islami yang Tenang untuk Tumbuh Kembang Anak.'}
              </h1>
              <p className="mt-4 max-w-[54ch] text-[15px] leading-relaxed text-gm-ink-muted sm:text-base">
                {primaryBanner?.subtitle ||
                  'Pilihan board book balita, kisah nabi, adab harian, hingga mainan edukasi dari penerbit Ahlan, Pinisi, PQS, dan mitra penerbit resmi lainnya.'}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-5">
                <Link
                  to={primaryBanner?.target_url || '/catalog'}
                  className="inline-flex items-center gap-2 rounded-lg bg-gm-forest px-5 py-3 text-sm font-semibold text-white transition hover:bg-gm-forest-hover"
                >
                  Jelajahi Katalog
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/catalog?status=preorder"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-gm-ink underline decoration-gm-border-strong underline-offset-4 transition hover:text-gm-forest hover:decoration-gm-forest"
                >
                  Lihat Program Pre-Order
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Etalase Rak Pilihan Nyata */}
            <div className="lg:col-span-5">
              <div className="rounded-lg border border-gm-border bg-gm-linen p-5 sm:p-6">
                <div className="flex items-center justify-between border-b border-gm-border pb-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-gm-ink-subtle">
                    Pilihan Rak Pekan Ini
                  </p>
                  <Link
                    to="/catalog"
                    className="text-xs font-semibold text-gm-forest hover:underline"
                  >
                    Semua rak &rarr;
                  </Link>
                </div>

                {loading ? (
                  <div className="mt-4 space-y-3">
                    {Array.from({ length: 3 }).map((_, idx) => (
                      <div key={idx} className="h-18 animate-pulse rounded-lg bg-gm-paper/80" />
                    ))}
                  </div>
                ) : shelfHighlights.length > 0 ? (
                  <ul className="mt-3 divide-y divide-gm-border">
                    {shelfHighlights.map((book) => {
                      const price = book.discount_price ?? book.effective_price ?? book.price;
                      return (
                        <li key={book.id} className="py-3 first:pt-2 last:pb-1">
                          <Link
                            to={`/product/${book.slug}`}
                            className="group flex items-center gap-3.5"
                          >
                            <div className="flex h-18 w-14 shrink-0 items-center justify-center rounded-sm border border-gm-border bg-gm-paper p-1.5">
                              {book.image_url ? (
                                <img
                                  src={book.image_url}
                                  alt={book.name}
                                  className="max-h-full max-w-full object-contain shadow-xs transition group-hover:scale-105"
                                />
                              ) : (
                                <span className="text-[10px] text-gm-ink-subtle">Buku</span>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-[11px] font-medium text-gm-ink-subtle truncate">
                                {[book.publisher, book.age_range].filter(Boolean).join(' · ')}
                              </p>
                              <p className="mt-0.5 line-clamp-1 text-sm font-semibold text-gm-ink group-hover:text-gm-forest">
                                {book.name}
                              </p>
                              <div className="mt-1 flex items-center gap-2">
                                <span className="tabular-nums text-xs font-bold text-gm-ink">
                                  {formatRupiah(price)}
                                </span>
                                {book.is_preorder && (
                                  <span className="rounded-sm bg-gm-ochre-soft px-1.5 py-0.5 text-[10px] font-semibold text-gm-ochre">
                                    Pre-Order
                                  </span>
                                )}
                              </div>
                            </div>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <div className="py-6 text-sm leading-relaxed text-gm-ink-muted">
                    <p className="font-serif text-base font-semibold text-gm-ink">
                      Toko Fisik Gerai Muslim Depok
                    </p>
                    <p className="mt-1">
                      Jl. Curugan No. 90, Tanah Baru, Kec. Beji. Buka untuk pesanan satuan maupun
                      pengadaan perpustakaan sekolah Islam.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {apiError && (
          <div className="mt-8">
            <AlertBanner
              type="warning"
              title="Katalog sedang disiapkan"
              message="Daftar buku belum dapat dimuat saat ini. Coba muat ulang halaman beberapa saat lagi atau hubungi admin toko."
            />
          </div>
        )}

        {/* Pilih Berdasarkan Usia Anak — Tata Letak Garis Rambut */}
        <section className="border-b border-gm-border py-12 lg:py-16" aria-labelledby="usia-heading">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2 id="usia-heading" className="font-serif text-2xl font-semibold text-gm-ink sm:text-3xl">
                Pilih Bacaan Sesuai Usia
              </h2>
              <p className="mt-1.5 text-sm text-gm-ink-muted">
                Saring koleksi berdasarkan tahap membaca dan usia anak.
              </p>
            </div>
            <Link
              to="/catalog"
              className="text-sm font-semibold text-gm-forest hover:underline"
            >
              Semua jenjang usia &rarr;
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 border-l border-t border-gm-border sm:grid-cols-3 lg:grid-cols-5">
            {AGE_RANGES.map((age) => (
              <Link
                key={age.value}
                to={`/catalog?age=${encodeURIComponent(age.value)}`}
                className="group flex flex-col justify-between border-b border-r border-gm-border bg-gm-paper p-5 transition hover:bg-gm-linen/70"
              >
                <div>
                  <span className="font-serif text-xl font-semibold text-gm-forest sm:text-2xl">
                    {age.label}
                  </span>
                  <p className="mt-1.5 text-sm font-semibold text-gm-ink">{age.subtitle}</p>
                  <p className="mt-1 text-xs leading-relaxed text-gm-ink-muted">
                    {AGE_DESCRIPTIONS[age.value] || 'Bacaan dan aktivitas belajar anak.'}
                  </p>
                </div>
                <span className="mt-4 text-xs font-semibold text-gm-forest opacity-85 group-hover:opacity-100">
                  Buka rak &rarr;
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Rak Pilihan Pekan Ini */}
        <section className="border-b border-gm-border py-12 lg:py-16" aria-labelledby="unggulan-heading">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2 id="unggulan-heading" className="font-serif text-2xl font-semibold text-gm-ink sm:text-3xl">
                Rak Pilihan Pekan Ini
              </h2>
              <p className="mt-1.5 text-sm text-gm-ink-muted">
                Buku siap kirim dan seri Pre-Order yang sedang banyak dicari orang tua.
              </p>
            </div>
            <Link to="/catalog" className="text-sm font-semibold text-gm-forest hover:underline">
              Lihat semua buku &rarr;
            </Link>
          </div>

          {loading ? (
            <div className="mt-7 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="space-y-3">
                  <div className="aspect-[4/5] animate-pulse rounded-lg bg-gm-linen" />
                  <div className="h-4 w-3/4 animate-pulse rounded-sm bg-gm-linen" />
                  <div className="h-4 w-1/2 animate-pulse rounded-sm bg-gm-linen" />
                </div>
              ))}
            </div>
          ) : featuredProducts.length > 0 ? (
            <div className="mt-7 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : !apiError ? (
            <p className="mt-6 text-sm text-gm-ink-muted">
              Belum ada produk pilihan yang ditampilkan saat ini.
            </p>
          ) : null}
        </section>

        {/* Kategori Buku & Edukasi */}
        <section className="border-b border-gm-border py-12 lg:py-16" aria-labelledby="kategori-heading">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2 id="kategori-heading" className="font-serif text-2xl font-semibold text-gm-ink sm:text-3xl">
                Kategori Buku &amp; Edukasi
              </h2>
              <p className="mt-1.5 text-sm text-gm-ink-muted">
                Telusuri rak berdasarkan topik bacaan dan alat belajar.
              </p>
            </div>
            <Link to="/catalog" className="text-sm font-semibold text-gm-forest hover:underline">
              Buka seluruh katalog &rarr;
            </Link>
          </div>

          {loading ? (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="h-20 animate-pulse rounded-lg bg-gm-linen" />
              ))}
            </div>
          ) : categories.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 border-l border-t border-gm-border sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/catalog?category=${encodeURIComponent(cat.slug)}`}
                  className="group flex items-center justify-between gap-4 border-b border-r border-gm-border bg-gm-paper p-5 transition hover:bg-gm-linen/60"
                >
                  <div className="min-w-0">
                    <h3 className="text-[15px] font-semibold text-gm-ink group-hover:text-gm-forest">
                      {cat.name}
                    </h3>
                    {cat.description && (
                      <p className="mt-1 line-clamp-1 text-xs text-gm-ink-muted">{cat.description}</p>
                    )}
                  </div>
                  <span className="font-mono tabular-nums shrink-0 text-xs font-medium text-gm-ink-subtle">
                    {cat.product_count} judul
                  </span>
                </Link>
              ))}
            </div>
          ) : null}
        </section>

        {/* Profil Toko Depok & Mitra Penerbit */}
        <section className="border-b border-gm-border py-12 lg:py-16" aria-labelledby="trust-heading">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 id="trust-heading" className="font-serif text-2xl font-semibold text-gm-ink sm:text-3xl">
                Mengapa Orang Tua Memilih Gerai Muslim
              </h2>
              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                {STORE_HIGHLIGHTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="flex items-start gap-3.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gm-border bg-gm-linen text-gm-forest">
                        <Icon className="h-4.5 w-4.5" />
                      </span>
                      <div>
                        <h3 className="text-sm font-semibold text-gm-ink">{item.title}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-gm-ink-muted">{item.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 lg:border-l lg:border-gm-border lg:pl-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-gm-ink-subtle">
                Mitra Penerbit &amp; Produsen Resmi
              </p>
              <p className="mt-2 text-sm leading-relaxed text-gm-ink-muted">
                Pilih langsung berdasarkan penerbit favorit keluarga Anda:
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
          </div>
        </section>

        {/* Kemitraan Sekolah & Reseller */}
        <section className="py-12 lg:py-14">
          <div className="flex flex-col items-start justify-between gap-6 rounded-lg border border-gm-border bg-gm-ochre-soft/75 p-6 sm:p-8 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-gm-ochre">
                <Users className="h-3.5 w-3.5" />
                Kemitraan Sekolah Islam, TK/PAUD &amp; Reseller
              </div>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-gm-ink">
                Pengadaan Perpustakaan Sekolah &amp; Program Reseller
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-gm-ink-muted">
                Melayani pengadaan perpustakaan TK/PAUD, SD Islam, TPA, serta pendaftaran reseller
                dan marketer dengan harga khusus mitra.
              </p>
            </div>
            <a
              href="https://wa.me/628985000372?text=Assalamualaikum%20Admin%20Gerai%20Muslim%2C%20saya%20ingin%20bertanya%20tentang%20pembelian%20sekolah%20atau%20reseller."
              target="_blank"
              rel="noreferrer"
              className="shrink-0 rounded-lg bg-gm-forest px-5 py-3 text-sm font-semibold text-white transition hover:bg-gm-forest-hover"
            >
              Hubungi Admin Kemitraan
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
