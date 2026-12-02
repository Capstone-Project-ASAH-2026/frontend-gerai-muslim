import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, Minus, Plus, ShoppingBag } from 'lucide-react';
import AlertBanner from '../../components/common/AlertBanner.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ProductCard from '../../components/storefront/ProductCard.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { fetchProductBySlug } from '../../services/api.js';
import { calculateDiscountPercent, formatRupiah } from '../../utils/formatters.js';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [qtyError, setQtyError] = useState('');

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setErrorMsg('');
    setQuantity(1);
    setQtyError('');

    fetchProductBySlug(slug)
      .then((data) => {
        if (!mounted) return;
        setProduct(data);
        document.title = `${data.name} — Gerai Muslim`;
      })
      .catch((err) => {
        if (!mounted) return;
        setProduct(null);
        setErrorMsg(err.message || 'Produk tidak ditemukan');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <div className="aspect-square animate-pulse rounded-2xl bg-stone-200" />
          <div className="space-y-4">
            <div className="h-8 w-3/4 animate-pulse rounded-xl bg-stone-200" />
            <div className="h-6 w-1/3 animate-pulse rounded-xl bg-stone-200" />
            <div className="h-32 animate-pulse rounded-2xl bg-stone-200" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <EmptyState
          title="Produk tidak ditemukan"
          description={errorMsg || 'Produk yang Anda cari mungkin sudah tidak tersedia.'}
          action={
            <Link
              to="/catalog"
              className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
            >
              Kembali ke Katalog
            </Link>
          }
        />
      </div>
    );
  }

  const effectivePrice = product.discount_price ?? product.effective_price ?? product.price;
  const discountPct = calculateDiscountPercent(product.price, product.discount_price);
  const maxStock = Number(product.stock) || 0;
  const isOutOfStock = maxStock <= 0;

  const handleQtyChange = (nextVal) => {
    const parsed = Number.parseInt(String(nextVal), 10);
    if (Number.isNaN(parsed) || parsed <= 0) {
      setQuantity(1);
      setQtyError('Jumlah pembelian harus minimal 1');
      return;
    }
    if (parsed > maxStock) {
      setQuantity(maxStock);
      setQtyError(`Jumlah melebihi stok tersedia (sisa stok: ${maxStock})`);
      return;
    }
    setQuantity(parsed);
    setQtyError('');
  };

  const handleAddToCart = () => {
    const result = addItem(product, quantity);
    if (!result.ok) {
      setQtyError(result.message);
    } else {
      setQtyError('');
    }
  };

  const handleBuyNow = () => {
    const result = addItem(product, quantity);
    if (result.ok) {
      navigate('/cart');
    } else {
      setQtyError(result.message);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <Link to="/" className="hover:text-emerald-700">
          Beranda
        </Link>
        <span>/</span>
        <Link to="/catalog" className="hover:text-emerald-700">
          Katalog
        </Link>
        {product.category_name && (
          <>
            <span>/</span>
            <Link
              to={`/catalog?category=${encodeURIComponent(product.category_slug)}`}
              className="hover:text-emerald-700"
            >
              {product.category_name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="font-semibold text-slate-800">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-xs">
            <img
              src={product.image_url || 'https://placehold.co/600x600/ecfdf5/065f46?text=Gerai+Muslim'}
              alt={product.name}
              className="aspect-square w-full object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            {product.is_preorder ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                <Clock className="h-3.5 w-3.5" />
                Pre-Order
              </span>
            ) : isOutOfStock ? (
              <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-bold text-slate-700">
                Stok Habis
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Ready Stock
              </span>
            )}
            {discountPct > 0 && (
              <span className="rounded-full bg-rose-600 px-3 py-1 text-xs font-bold text-white">
                Diskon {discountPct}%
              </span>
            )}
          </div>

          <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">{product.name}</h1>

          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-emerald-800">
              {formatRupiah(effectivePrice)}
            </span>
            {discountPct > 0 && (
              <span className="text-base text-slate-400 line-through">
                {formatRupiah(product.price)}
              </span>
            )}
          </div>

          {product.is_preorder && (
            <div className="mt-4">
              <AlertBanner
                type="warning"
                title="Produk Pre-Order (PO)"
                message={
                  product.preorder_estimate ||
                  'Produk ini menggunakan skema Pre-Order. Estimasi pengiriman mengikuti jadwal penerbit.'
                }
              />
            </div>
          )}

          {/* Tabel Spesifikasi Terstruktur */}
          <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-5">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-700">
              Spesifikasi Produk
            </h2>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-xs text-slate-500">Rentang Usia</dt>
                <dd className="font-semibold text-slate-900">{product.age_range || '-'}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Penerbit</dt>
                <dd className="font-semibold text-slate-900">{product.publisher || '-'}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Format</dt>
                <dd className="font-semibold text-slate-900">{product.book_format || '-'}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Kategori</dt>
                <dd className="font-semibold text-slate-900">{product.category_name || '-'}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Berat</dt>
                <dd className="font-semibold text-slate-900">{product.weight_gram || 300} gram</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">SKU / Stok</dt>
                <dd className="font-semibold text-slate-900">
                  {product.sku} ({maxStock} tersedia)
                </dd>
              </div>
            </dl>
          </div>

          {/* Aksi Pembelian */}
          <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-5">
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <span className="block text-xs font-semibold text-slate-500">Jumlah</span>
                <div className="mt-1.5 inline-flex items-center rounded-xl border border-stone-300 bg-stone-50">
                  <button
                    type="button"
                    disabled={isOutOfStock || quantity <= 1}
                    onClick={() => handleQtyChange(quantity - 1)}
                    aria-label="Kurangi jumlah"
                    className="p-2.5 text-slate-700 hover:bg-stone-200 disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <input
                    type="number"
                    min="1"
                    max={maxStock}
                    disabled={isOutOfStock}
                    value={quantity}
                    onChange={(e) => handleQtyChange(e.target.value)}
                    aria-label="Jumlah pembelian"
                    className="w-14 bg-transparent text-center text-sm font-bold text-slate-900 focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={isOutOfStock || quantity >= maxStock}
                    onClick={() => handleQtyChange(quantity + 1)}
                    aria-label="Tambah jumlah"
                    className="p-2.5 text-slate-700 hover:bg-stone-200 disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex flex-1 flex-wrap gap-2.5 pt-4 sm:pt-5">
                <button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={handleAddToCart}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-700 bg-emerald-50 px-5 py-3 text-sm font-bold text-emerald-800 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Tambah ke Keranjang
                </button>
                <button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={handleBuyNow}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-stone-300 cursor-pointer"
                >
                  Beli Sekarang
                </button>
              </div>
            </div>

            {qtyError && <p className="mt-2.5 text-xs font-semibold text-rose-600">{qtyError}</p>}
          </div>

          <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-5">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-700">
              Deskripsi Produk
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {product.description}
            </p>
          </div>
        </div>
      </div>

      {Array.isArray(product.related_products) && product.related_products.length > 0 && (
        <section className="mt-14" aria-labelledby="related-heading">
          <div className="flex items-center justify-between">
            <h2 id="related-heading" className="text-xl font-extrabold text-slate-900">
              Produk Terkait Lainnya
            </h2>
            <Link to="/catalog" className="inline-flex items-center gap-1 text-sm font-bold text-emerald-700">
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Katalog
            </Link>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
            {product.related_products.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
