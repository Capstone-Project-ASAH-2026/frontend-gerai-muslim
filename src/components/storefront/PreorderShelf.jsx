import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Clock, ShoppingBag } from 'lucide-react';
import { useCart } from '../../context/CartContext.jsx';
import { formatRupiah } from '../../utils/formatters.js';

export default function PreorderShelf({ products = [], loading = false }) {
  const scrollRef = useRef(null);
  const { addItem } = useCart();

  if (!loading && products.length === 0) {
    return null;
  }

  const scrollByAmount = (direction) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({
      left: direction * 300,
      behavior: 'smooth',
    });
  };

  return (
    <section className="border-b border-gm-border py-12 lg:py-16" aria-labelledby="preorder-shelf-heading">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-gm-ochre">
            <Clock className="h-3.5 w-3.5" />
            Program PO Penerbit Resmi
          </p>
          <h2 id="preorder-shelf-heading" className="mt-1 font-serif text-2xl font-semibold text-gm-ink sm:text-3xl">
            Sedang Dibuka Pre-Order
          </h2>
          <p className="mt-1 text-sm text-gm-ink-muted">
            Judul baru dan cetak ulang yang bisa dipesan lebih awal beserta estimasi kirimnya.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1.5 sm:flex">
            <button
              type="button"
              onClick={() => scrollByAmount(-1)}
              aria-label="Geser rak Pre-Order ke kiri"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gm-border-strong bg-gm-surface text-gm-ink transition hover:border-gm-forest hover:text-gm-forest cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount(1)}
              aria-label="Geser rak Pre-Order ke kanan"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gm-border-strong bg-gm-surface text-gm-ink transition hover:border-gm-forest hover:text-gm-forest cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <Link
            to="/catalog?status=preorder"
            className="ml-2 text-sm font-semibold text-gm-forest hover:underline"
          >
            Semua Pre-Order &rarr;
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="mt-6 flex gap-5 overflow-hidden">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="w-[220px] shrink-0 space-y-3 sm:w-[240px]">
              <div className="aspect-[4/5] animate-pulse rounded-lg bg-gm-linen" />
              <div className="h-4 w-3/4 animate-pulse rounded-sm bg-gm-linen" />
              <div className="h-4 w-1/2 animate-pulse rounded-sm bg-gm-linen" />
            </div>
          ))}
        </div>
      ) : (
        <div
          ref={scrollRef}
          className="mt-6 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-3"
        >
          {products.map((item) => {
            const effectivePrice = item.discount_price ?? item.effective_price ?? item.price;
            const outOfStock = Number(item.stock) <= 0;

            return (
              <article
                key={item.id}
                className="group flex w-[220px] shrink-0 snap-start flex-col sm:w-[240px]"
              >
                <Link
                  to={`/product/${item.slug}`}
                  className="relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-lg bg-gm-linen p-4"
                >
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.name}
                      loading="lazy"
                      className="max-h-full max-w-full rounded-xs object-contain shadow-[0_8px_18px_rgba(28,25,23,0.12)] transition duration-300 group-hover:-translate-y-1"
                    />
                  ) : (
                    <span className="text-xs text-gm-ink-subtle">Sampul PO</span>
                  )}
                  <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-sm bg-gm-ochre px-2 py-0.5 text-[11px] font-semibold text-white">
                    <Clock className="h-3 w-3" />
                    Pre-Order
                  </span>
                </Link>

                <div className="flex flex-1 flex-col pt-3">
                  <p className="truncate text-[11px] font-medium text-gm-ink-subtle">
                    {[item.publisher, item.age_range].filter(Boolean).join(' · ')}
                  </p>
                  <Link
                    to={`/product/${item.slug}`}
                    className="mt-1 line-clamp-2 text-[15px] font-semibold leading-snug text-gm-ink group-hover:text-gm-forest"
                  >
                    {item.name}
                  </Link>
                  {item.preorder_estimate && (
                    <p className="mt-1 line-clamp-1 text-[11px] font-medium text-gm-ochre">
                      {item.preorder_estimate}
                    </p>
                  )}

                  <div className="mt-auto pt-2.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="tabular-nums text-[15px] font-bold text-gm-ink">
                        {formatRupiah(effectivePrice)}
                      </span>
                      <span className="text-[11px] text-gm-ink-subtle">Kuota {item.stock}</span>
                    </div>
                    <button
                      type="button"
                      disabled={outOfStock}
                      onClick={() => addItem(item, 1)}
                      className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-gm-border-strong bg-gm-surface px-3 py-2 text-xs font-semibold text-gm-ink transition hover:border-gm-forest hover:bg-gm-forest hover:text-white disabled:opacity-50 cursor-pointer"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      {outOfStock ? 'Kuota Penuh' : 'Ikut Pre-Order'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
