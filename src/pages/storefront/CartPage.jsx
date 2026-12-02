import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import EmptyState from '../../components/common/EmptyState.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { formatRupiah } from '../../utils/formatters.js';

export default function CartPage() {
  const { items, subtotalAmount, totalItems, updateQuantity, removeItem } = useCart();
  const [itemErrors, setItemErrors] = useState({});

  useEffect(() => {
    document.title = 'Keranjang Belanja — Gerai Muslim';
  }, []);

  const handleQty = (productId, nextQty) => {
    const res = updateQuantity(productId, nextQty);
    setItemErrors((prev) => ({
      ...prev,
      [productId]: res.ok ? '' : res.message,
    }));
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <h1 className="mb-6 font-serif text-2xl font-semibold text-gm-ink sm:text-3xl">
          Keranjang Belanja
        </h1>
        <EmptyState
          icon={ShoppingBag}
          title="Keranjang Anda masih kosong"
          description="Belum ada buku atau mainan edukasi di keranjang. Anda bisa mulai memilih dari daftar katalog atau filter usia anak."
          action={
            <Link
              to="/catalog"
              className="inline-flex items-center gap-2 rounded-lg bg-gm-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-gm-forest-hover"
            >
              Lihat Katalog
              <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="border-b border-gm-border pb-5">
        <h1 className="font-serif text-2xl font-semibold text-gm-ink sm:text-3xl">
          Keranjang Belanja ({totalItems} item)
        </h1>
      </div>

      <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="divide-y divide-gm-border border-b border-t border-gm-border lg:col-span-8">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center"
            >
              <Link
                to={`/product/${item.slug}`}
                className="flex h-24 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gm-linen p-2"
              >
                {item.image_url ? (
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="max-h-full max-w-full object-contain shadow-xs"
                  />
                ) : (
                  <span className="text-[10px] text-gm-ink-subtle">Buku</span>
                )}
              </Link>

              <div className="flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link
                      to={`/product/${item.slug}`}
                      className="text-[15px] font-semibold text-gm-ink hover:text-gm-forest"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-gm-ink-subtle">
                      {[item.publisher, item.age_range, `Sisa stok ${item.stock}`].filter(Boolean).join(' · ')}
                    </p>
                    {item.is_preorder && (
                      <span className="mt-1.5 inline-block rounded-sm bg-gm-ochre-soft px-2 py-0.5 text-[11px] font-semibold text-gm-ochre">
                        Pre-Order
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label={`Hapus ${item.name}`}
                    className="rounded-lg p-1.5 text-gm-ink-subtle transition hover:bg-gm-terracotta-soft hover:text-gm-terracotta cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="tabular-nums text-sm font-bold text-gm-ink">
                      {formatRupiah(item.price * item.quantity)}
                    </p>
                    <p className="tabular-nums text-xs text-gm-ink-subtle">
                      {formatRupiah(item.price)} / buku
                    </p>
                  </div>

                  <div className="inline-flex items-center rounded-lg border border-gm-border-strong bg-gm-surface">
                    <button
                      type="button"
                      onClick={() => handleQty(item.id, item.quantity - 1)}
                      aria-label="Kurangi jumlah"
                      className="p-2 text-gm-ink hover:bg-gm-linen cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <input
                      type="number"
                      min="1"
                      max={item.stock}
                      value={item.quantity}
                      onChange={(e) => handleQty(item.id, Number.parseInt(e.target.value, 10))}
                      aria-label={`Jumlah ${item.name}`}
                      className="tabular-nums w-12 bg-transparent text-center text-sm font-bold text-gm-ink focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleQty(item.id, item.quantity + 1)}
                      aria-label="Tambah jumlah"
                      className="p-2 text-gm-ink hover:bg-gm-linen cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {itemErrors[item.id] && (
                  <p className="mt-2 text-xs font-semibold text-gm-terracotta">{itemErrors[item.id]}</p>
                )}
              </div>
            </div>
          ))}
        </div>

        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-lg border border-gm-border bg-gm-surface p-6">
            <h2 className="font-serif text-lg font-semibold text-gm-ink">Ringkasan Belanja</h2>
            <dl className="mt-4 space-y-2.5 border-b border-gm-border pb-4 text-sm">
              <div className="flex justify-between text-gm-ink-muted">
                <dt>Total Produk ({totalItems} pcs)</dt>
                <dd className="tabular-nums font-semibold text-gm-ink">{formatRupiah(subtotalAmount)}</dd>
              </div>
              <div className="flex justify-between text-gm-ink-muted">
                <dt>Biaya Layanan</dt>
                <dd className="font-semibold text-gm-forest">Gratis</dd>
              </div>
            </dl>
            <div className="mt-4 flex justify-between text-base font-bold text-gm-ink">
              <span>Total Tagihan</span>
              <span className="tabular-nums text-gm-forest">{formatRupiah(subtotalAmount)}</span>
            </div>

            <Link
              to="/checkout"
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gm-forest px-5 py-3 text-sm font-semibold text-white transition hover:bg-gm-forest-hover"
            >
              Lanjut ke Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to="/catalog"
              className="mt-3 block text-center text-xs font-medium text-gm-ink-muted hover:text-gm-forest hover:underline"
            >
              Tambah judul lain dari katalog
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
