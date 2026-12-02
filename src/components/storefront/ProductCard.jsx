import { Link } from 'react-router-dom';
import { Clock, ShoppingBag } from 'lucide-react';
import { useCart } from '../../context/CartContext.jsx';
import { calculateDiscountPercent, formatRupiah } from '../../utils/formatters.js';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const effectivePrice = product.discount_price ?? product.effective_price ?? product.price;
  const discountPct = calculateDiscountPercent(product.price, product.discount_price);
  const isOutOfStock = Number(product.stock) <= 0;

  let statusTag = null;
  if (isOutOfStock) {
    statusTag = {
      label: 'Habis',
      className: 'bg-gm-terracotta text-white',
      icon: null,
    };
  } else if (product.is_preorder) {
    statusTag = {
      label: 'Pre-Order',
      className: 'bg-gm-ochre text-white',
      icon: Clock,
    };
  } else if (discountPct > 0) {
    statusTag = {
      label: `Hemat ${discountPct}%`,
      className: 'bg-gm-terracotta-soft text-gm-terracotta border border-gm-terracotta/25',
      icon: null,
    };
  }

  return (
    <article className="group flex flex-col">
      <Link
        to={`/product/${product.slug}`}
        className="relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-lg bg-gm-linen p-4 sm:p-5"
      >
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            className="max-h-full max-w-full rounded-xs object-contain shadow-[0_8px_18px_rgba(28,25,23,0.12)] transition duration-300 group-hover:-translate-y-1"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center rounded-sm border border-gm-border bg-gm-paper text-xs font-medium text-gm-ink-subtle">
            Sampul belum tersedia
          </div>
        )}

        {statusTag && (
          <span
            className={`absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-[11px] font-semibold ${statusTag.className}`}
          >
            {statusTag.icon && <statusTag.icon className="h-3 w-3" />}
            {statusTag.label}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col pt-3">
        <p className="truncate text-[11px] font-medium text-gm-ink-subtle">
          {[product.publisher, product.age_range].filter(Boolean).join(' · ')}
        </p>

        <Link
          to={`/product/${product.slug}`}
          className="mt-1 line-clamp-2 text-[15px] font-semibold leading-snug text-gm-ink transition group-hover:text-gm-forest"
        >
          {product.name}
        </Link>

        <div className="mt-auto pt-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
            <div className="flex items-baseline gap-2">
              <span className="tabular-nums text-[15px] font-bold text-gm-ink">
                {formatRupiah(effectivePrice)}
              </span>
              {discountPct > 0 && (
                <span className="tabular-nums text-xs text-gm-ink-subtle line-through">
                  {formatRupiah(product.price)}
                </span>
              )}
            </div>
            <span className="text-[11px] text-gm-ink-subtle">
              {isOutOfStock
                ? 'Stok habis'
                : product.is_preorder
                ? `Kuota PO ${product.stock}`
                : `Stok ${product.stock}`}
            </span>
          </div>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => addItem(product, 1)}
            className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-gm-border-strong bg-gm-surface px-3 py-2 text-xs font-semibold text-gm-ink transition hover:border-gm-forest hover:bg-gm-forest hover:text-white disabled:cursor-not-allowed disabled:border-gm-border disabled:bg-gm-linen disabled:text-gm-ink-subtle cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {isOutOfStock ? 'Stok Habis' : product.is_preorder ? 'Ikut Pre-Order' : '+ Keranjang'}
          </button>
        </div>
      </div>
    </article>
  );
}
