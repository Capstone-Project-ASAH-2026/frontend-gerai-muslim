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
        <h1 className="mb-6 text-2xl font-extrabold text-slate-900">Keranjang Belanja</h1>
        <EmptyState
          icon={ShoppingBag}
          title="Keranjang belanja Anda masih kosong"
          description="Yuk pilih buku Islami anak, board book, atau mainan edukasi favorit di katalog Gerai Muslim."
          action={
            <Link
              to="/catalog"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
            >
              Mulai Belanja
              <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
        Keranjang Belanja ({totalItems} item)
      </h1>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4 sm:flex-row sm:items-center"
            >
              <Link to={`/product/${item.slug}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-stone-100">
                <img
                  src={item.image_url || 'https://placehold.co/200x200/ecfdf5/065f46?text=GM'}
                  alt={item.name}
                  className="h-full w-full object-cover"
                />
              </Link>

              <div className="flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link
                      to={`/product/${item.slug}`}
                      className="text-sm font-bold text-slate-900 hover:text-emerald-700"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {item.publisher} · {item.age_range} · Sisa stok: {item.stock}
                    </p>
                    {item.is_preorder && (
                      <span className="mt-1 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                        Pre-Order
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label={`Hapus ${item.name}`}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-extrabold text-emerald-800">
                      {formatRupiah(item.price * item.quantity)}
                    </p>
                    <p className="text-xs text-slate-400">{formatRupiah(item.price)} / pcs</p>
                  </div>

                  <div className="inline-flex items-center rounded-xl border border-stone-300 bg-stone-50">
                    <button
                      type="button"
                      onClick={() => handleQty(item.id, item.quantity - 1)}
                      aria-label="Kurangi jumlah"
                      className="p-2 text-slate-700 hover:bg-stone-200 cursor-pointer"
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
                      className="w-12 bg-transparent text-center text-sm font-bold text-slate-900 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleQty(item.id, item.quantity + 1)}
                      aria-label="Tambah jumlah"
                      className="p-2 text-slate-700 hover:bg-stone-200 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {itemErrors[item.id] && (
                  <p className="mt-2 text-xs font-semibold text-rose-600">{itemErrors[item.id]}</p>
                )}
              </div>
            </div>
          ))}
        </div>

        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
            <h2 className="text-base font-extrabold text-slate-900">Ringkasan Belanja</h2>
            <dl className="mt-4 space-y-2.5 border-b border-stone-200 pb-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <dt>Total Produk ({totalItems} pcs)</dt>
                <dd className="font-semibold text-slate-900">{formatRupiah(subtotalAmount)}</dd>
              </div>
              <div className="flex justify-between text-slate-600">
                <dt>Biaya Layanan Gateway</dt>
                <dd className="font-semibold text-emerald-700">Gratis (Sandbox)</dd>
              </div>
            </dl>
            <div className="mt-4 flex justify-between text-base font-extrabold text-slate-900">
              <span>Total Pembayaran</span>
              <span className="text-emerald-800">{formatRupiah(subtotalAmount)}</span>
            </div>

            <Link
              to="/checkout"
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800"
            >
              Lanjut ke Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to="/catalog"
              className="mt-3 block text-center text-xs font-semibold text-slate-600 hover:text-emerald-700"
            >
              Tambah produk lain dari katalog
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
