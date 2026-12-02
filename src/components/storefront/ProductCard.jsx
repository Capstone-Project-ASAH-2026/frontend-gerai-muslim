import { Link } from 'react-router-dom';
import { Clock, ShoppingBag } from 'lucide-react';
import { useCart } from '../../context/CartContext.jsx';
import { calculateDiscountPercent, formatRupiah } from '../../utils/formatters.js';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const effectivePrice = product.discount_price ?? product.effective_price ?? product.price;
  const discountPct = calculateDiscountPercent(product.price, product.discount_price);
  const isOutOfStock = Number(product.stock) <= 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs transition hover:border-emerald-300 hover:shadow-md">
      <Link to={`/product/${product.slug}`} className="relative block aspect-square overflow-hidden bg-stone-100">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-emerald-50 text-xs font-semibold text-emerald-700">
            Gerai Muslim
          </div>
        )}

        <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
          {product.is_preorder && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-xs">
              <Clock className="h-3 w-3" />
              Pre-Order
            </span>
          )}
          {discountPct > 0 && (
            <span className="rounded-full bg-rose-600 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-xs">
              Hemat {discountPct}%
            </span>
          )}
          {isOutOfStock && (
            <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-bold text-white">
              Stok Habis
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          {product.age_range && (
            <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-800">
              {product.age_range}
            </span>
          )}
          {product.publisher && (
            <span className="rounded-md bg-stone-100 px-2 py-0.5 font-medium text-slate-600">
              {product.publisher}
            </span>
          )}
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="mt-2 line-clamp-2 text-sm font-bold leading-snug text-slate-900 group-hover:text-emerald-700 transition"
        >
          {product.name}
        </Link>

        <div className="mt-auto pt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-extrabold text-emerald-800">
              {formatRupiah(effectivePrice)}
            </span>
            {discountPct > 0 && (
              <span className="text-xs text-slate-400 line-through">
                {formatRupiah(product.price)}
              </span>
            )}
          </div>

          <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
            <span>
              {isOutOfStock
                ? 'Stok habis'
                : product.is_preorder
                ? `Kuota PO: ${product.stock}`
                : `Stok: ${product.stock}`}
            </span>
          </div>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => addItem(product, 1)}
            className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-slate-500 cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {isOutOfStock ? 'Stok Habis' : product.is_preorder ? 'Pesan Pre-Order' : 'Tambah ke Keranjang'}
          </button>
        </div>
      </div>
    </article>
  );
}
