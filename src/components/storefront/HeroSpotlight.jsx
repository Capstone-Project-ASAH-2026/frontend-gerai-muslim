import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Clock, ShoppingBag, Tag } from 'lucide-react';
import { useCart } from '../../context/CartContext.jsx';
import { calculateDiscountPercent, formatRupiah } from '../../utils/formatters.js';

export default function HeroSpotlight({
  banner,
  featuredBook,
  preorderBook,
  promoBook,
  loading,
}) {
  const { addItem } = useCart();

  const featuredPrice = featuredBook
    ? featuredBook.discount_price ?? featuredBook.effective_price ?? featuredBook.price
    : 0;
  const featuredDiscount = featuredBook
    ? calculateDiscountPercent(featuredBook.price, featuredBook.discount_price)
    : 0;
  const featuredOutOfStock = featuredBook ? Number(featuredBook.stock) <= 0 : false;

  const preorderPrice = preorderBook
    ? preorderBook.discount_price ?? preorderBook.effective_price ?? preorderBook.price
    : 0;

  const promoPrice = promoBook
    ? promoBook.discount_price ?? promoBook.effective_price ?? promoBook.price
    : 0;
  const promoDiscount = promoBook
    ? calculateDiscountPercent(promoBook.price, promoBook.discount_price)
    : 0;

  return (
    <section className="border-b border-gm-border bg-gm-paper">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* Tajuk Broadsheet Atas */}
        <div className="flex flex-col justify-between gap-4 border-b border-gm-border pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-gm-ink-subtle">
              Edisi Keluarga · Kurasi Toko Beji, Depok
            </p>
            <h1 className="mt-2 font-serif text-2xl font-semibold leading-[1.15] tracking-[-0.015em] text-gm-ink sm:text-3xl lg:text-[2.45rem]">
              {banner?.title || 'Kurasi Bacaan Islami & Edukasi untuk Tumbuh Kembang Anak.'}
            </h1>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-4">
            <Link
              to={banner?.target_url || '/catalog'}
              className="inline-flex items-center gap-2 rounded-lg bg-gm-forest px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-gm-forest-hover"
            >
              Jelajahi Katalog
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/catalog?status=preorder"
              className="text-sm font-semibold text-gm-ink underline decoration-gm-border-strong underline-offset-4 transition hover:text-gm-forest hover:decoration-gm-forest"
            >
              Program Pre-Order
            </Link>
          </div>
        </div>

        {/* Grid Asimetris 65% / 35%: Sorotan Buku Utama + 2 Slot Samping */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Kolom Kiri (8/12 — Sorotan Utama Buku Pilihan) */}
          <div className="lg:col-span-8">
            {loading ? (
              <div className="grid grid-cols-1 gap-6 rounded-lg border border-gm-border bg-gm-linen p-6 sm:grid-cols-12 sm:p-8">
                <div className="aspect-[3/4] animate-pulse rounded-sm bg-gm-paper/70 sm:col-span-5" />
                <div className="space-y-4 sm:col-span-7">
                  <div className="h-4 w-28 animate-pulse rounded-sm bg-gm-paper/70" />
                  <div className="h-8 w-5/6 animate-pulse rounded-sm bg-gm-paper/70" />
                  <div className="h-20 animate-pulse rounded-sm bg-gm-paper/70" />
                  <div className="h-10 w-44 animate-pulse rounded-sm bg-gm-paper/70" />
                </div>
              </div>
            ) : featuredBook ? (
              <div className="grid h-full grid-cols-1 items-center gap-6 rounded-lg border border-gm-border bg-gm-linen p-6 sm:grid-cols-12 sm:p-8">
                <Link
                  to={`/product/${featuredBook.slug}`}
                  className="group relative flex aspect-[3/4] max-h-[340px] w-full items-center justify-center overflow-hidden rounded-sm bg-gm-paper/75 p-4 sm:col-span-5"
                >
                  {featuredBook.image_url ? (
                    <img
                      src={featuredBook.image_url}
                      alt={featuredBook.name}
                      className="max-h-full max-w-full rounded-xs object-contain shadow-[0_14px_30px_rgba(28,25,23,0.16)] transition duration-300 group-hover:-translate-y-1"
                    />
                  ) : (
                    <BookOpen className="h-10 w-10 text-gm-ink-subtle" />
                  )}
                </Link>

                <div className="flex flex-col sm:col-span-7">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-gm-forest">
                      Pilihan Redaksi Pekan Ini
                    </span>
                    {featuredDiscount > 0 && (
                      <span className="rounded-sm bg-gm-terracotta-soft px-2 py-0.5 text-[11px] font-semibold text-gm-terracotta">
                        Hemat {featuredDiscount}%
                      </span>
                    )}
                  </div>

                  <Link
                    to={`/product/${featuredBook.slug}`}
                    className="mt-2 font-serif text-2xl font-semibold leading-tight text-gm-ink transition hover:text-gm-forest sm:text-[1.85rem]"
                  >
                    {featuredBook.name}
                  </Link>

                  <p className="mt-2 text-xs font-medium text-gm-ink-subtle">
                    {[featuredBook.publisher, featuredBook.age_range, featuredBook.book_format]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>

                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-gm-ink-muted">
                    {featuredBook.description}
                  </p>

                  <div className="mt-5 flex items-baseline gap-2.5">
                    <span className="tabular-nums text-xl font-bold text-gm-ink">
                      {formatRupiah(featuredPrice)}
                    </span>
                    {featuredDiscount > 0 && (
                      <span className="tabular-nums text-sm text-gm-ink-subtle line-through">
                        {formatRupiah(featuredBook.price)}
                      </span>
                    )}
                    <span className="ml-2 text-xs text-gm-ink-subtle">
                      {featuredOutOfStock
                        ? 'Stok habis'
                        : featuredBook.is_preorder
                        ? `Kuota PO ${featuredBook.stock}`
                        : `Tersedia ${featuredBook.stock}`}
                    </span>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      disabled={featuredOutOfStock}
                      onClick={() => addItem(featuredBook, 1)}
                      className="inline-flex items-center gap-2 rounded-lg bg-gm-forest px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-gm-forest-hover disabled:opacity-50 cursor-pointer"
                    >
                      <ShoppingBag className="h-4 w-4" />
                      {featuredOutOfStock
                        ? 'Stok Habis'
                        : featuredBook.is_preorder
                        ? 'Ikut Pre-Order'
                        : '+ Keranjang'}
                    </button>
                    <Link
                      to={`/product/${featuredBook.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-gm-border-strong bg-gm-surface px-4 py-2.5 text-sm font-semibold text-gm-ink transition hover:border-gm-forest hover:text-gm-forest"
                    >
                      Baca Detail
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex h-full flex-col justify-between rounded-lg border border-gm-border bg-gm-linen p-6 sm:p-8">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-gm-forest">
                    Kurasi Rak Gerai Muslim
                  </span>
                  <h2 className="mt-2 font-serif text-2xl font-semibold text-gm-ink sm:text-3xl">
                    Dari Board Book Balita hingga Sirah Nabawiyah Anak
                  </h2>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-gm-ink-muted">
                    {banner?.subtitle ||
                      'Setiap judul dipilih dari 20+ penerbit buku anak Islami dan produsen mainan edukasi seperti Ahlan, Pinisi Samudra Ilmu, PQS, El Hana, dan At Tuqa.'}
                  </p>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-3 border-t border-gm-border pt-5 sm:grid-cols-3">
                  <div>
                    <p className="font-serif text-base font-semibold text-gm-ink">Board Book &amp; Balita</p>
                    <p className="mt-0.5 text-xs text-gm-ink-muted">Halaman tebal tahan sobek untuk usia 0–3 tahun.</p>
                  </div>
                  <div>
                    <p className="font-serif text-base font-semibold text-gm-ink">Adab &amp; Kisah Nabi</p>
                    <p className="mt-0.5 text-xs text-gm-ink-muted">Bacaan harian untuk usia PAUD, TK, dan SD.</p>
                  </div>
                  <div>
                    <p className="font-serif text-base font-semibold text-gm-ink">Mainan Montessori</p>
                    <p className="mt-0.5 text-xs text-gm-ink-muted">Alat bantu motorik &amp; belajar hijaiyah di rumah.</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Kolom Kanan (4/12 — 2 Modul Kurasi Vertikal: Pre-Order & Promo) */}
          <div className="flex flex-col gap-4 lg:col-span-4">
            {/* Slot 1: Program Pre-Order */}
            <div className="flex flex-1 flex-col gap-3.5 rounded-lg border border-gm-border bg-gm-ochre-soft/75 p-5">
              <div className="flex items-center justify-between border-b border-gm-border pb-2.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-gm-ochre">
                  <Clock className="h-3.5 w-3.5" />
                  Sedang Pre-Order
                </span>
                <Link
                  to="/catalog?status=preorder"
                  className="text-xs font-semibold text-gm-ink hover:text-gm-forest hover:underline"
                >
                  Semua PO &rarr;
                </Link>
              </div>

              {preorderBook ? (
                <Link
                  to={`/product/${preorderBook.slug}`}
                  className="group flex flex-1 items-center gap-4"
                >
                  <div className="flex h-24 w-20 shrink-0 items-center justify-center rounded-sm border border-gm-border bg-gm-paper p-1.5">
                    {preorderBook.image_url ? (
                      <img
                        src={preorderBook.image_url}
                        alt={preorderBook.name}
                        className="max-h-full max-w-full object-contain shadow-xs transition group-hover:scale-105"
                      />
                    ) : (
                      <Clock className="h-5 w-5 text-gm-ochre" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-semibold leading-snug text-gm-ink group-hover:text-gm-forest">
                      {preorderBook.name}
                    </p>
                    <p className="mt-1 line-clamp-1 text-[11px] text-gm-ink-muted">
                      {preorderBook.preorder_estimate || preorderBook.publisher}
                    </p>
                    <p className="tabular-nums mt-1.5 text-sm font-bold text-gm-ink">
                      {formatRupiah(preorderPrice)}
                    </p>
                  </div>
                </Link>
              ) : (
                <div className="flex-1">
                  <p className="font-serif text-base font-semibold text-gm-ink">
                    Judul Terbitan Baru Penerbit Mitra
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-gm-ink-muted">
                    Ikuti pre-order buku Islami anak dengan estimasi cetak dan pengiriman yang tertulis jelas.
                  </p>
                </div>
              )}
            </div>

            {/* Slot 2: Buku Diskon & Promo */}
            <div className="flex flex-1 flex-col gap-3.5 rounded-lg border border-gm-border bg-gm-surface p-5">
              <div className="flex items-center justify-between border-b border-gm-border pb-2.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-gm-terracotta">
                  <Tag className="h-3.5 w-3.5" />
                  Promo Pekan Ini
                </span>
                <Link
                  to="/catalog?status=sale"
                  className="text-xs font-semibold text-gm-ink hover:text-gm-forest hover:underline"
                >
                  Semua Promo &rarr;
                </Link>
              </div>

              {promoBook ? (
                <Link
                  to={`/product/${promoBook.slug}`}
                  className="group flex flex-1 items-center gap-4"
                >
                  <div className="flex h-24 w-20 shrink-0 items-center justify-center rounded-sm border border-gm-border bg-gm-linen p-1.5">
                    {promoBook.image_url ? (
                      <img
                        src={promoBook.image_url}
                        alt={promoBook.name}
                        className="max-h-full max-w-full object-contain shadow-xs transition group-hover:scale-105"
                      />
                    ) : (
                      <Tag className="h-5 w-5 text-gm-terracotta" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      {promoDiscount > 0 && (
                        <span className="rounded-sm bg-gm-terracotta-soft px-1.5 py-0.5 text-[10px] font-semibold text-gm-terracotta">
                          Hemat {promoDiscount}%
                        </span>
                      )}
                      <span className="truncate text-[11px] text-gm-ink-subtle">
                        {promoBook.publisher}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm font-semibold leading-snug text-gm-ink group-hover:text-gm-forest">
                      {promoBook.name}
                    </p>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="tabular-nums text-sm font-bold text-gm-ink">
                        {formatRupiah(promoPrice)}
                      </span>
                      {promoDiscount > 0 && (
                        <span className="tabular-nums text-xs text-gm-ink-subtle line-through">
                          {formatRupiah(promoBook.price)}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ) : (
                <div className="flex-1">
                  <p className="font-serif text-base font-semibold text-gm-ink">
                    Potongan Harga &amp; Paket Hemat
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-gm-ink-muted">
                    Temukan buku pilihan dengan potongan harga langsung maupun paket seri keluarga.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
