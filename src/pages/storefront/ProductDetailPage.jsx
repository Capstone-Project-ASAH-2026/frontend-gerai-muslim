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
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="aspect-[4/5] animate-pulse rounded-lg bg-gm-linen md:col-span-5" />
          <div className="space-y-4 md:col-span-7">
            <div className="h-8 w-3/4 animate-pulse rounded-lg bg-gm-linen" />
            <div className="h-6 w-1/3 animate-pulse rounded-lg bg-gm-linen" />
            <div className="h-32 animate-pulse rounded-lg bg-gm-linen" />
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
          description={errorMsg || 'Judul yang Anda cari mungkin sudah tidak tersedia.'}
          action={
            <Link
              to="/catalog"
              className="rounded-lg bg-gm-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-gm-forest-hover"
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
      setQtyError('Jumlah pembelian minimal 1');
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
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-gm-ink-subtle">
        <Link to="/" className="hover:text-gm-forest">
          Beranda
        </Link>
        <span>/</span>
        <Link to="/catalog" className="hover:text-gm-forest">
          Katalog
        </Link>
        {product.category_name && (
          <>
            <span>/</span>
            <Link
              to={`/catalog?category=${encodeURIComponent(product.category_slug)}`}
              className="hover:text-gm-forest"
            >
              {product.category_name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="font-medium text-gm-ink">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5 lg:sticky lg:top-32 lg:self-start">
          <div className="flex aspect-[4/5] items-center justify-center overflow-hidden rounded-lg border border-gm-border bg-gm-linen p-6 sm:p-8">
            {product.image_url ? (
              <img
                src={product.image_url}
                alt={product.name}
                className="max-h-full max-w-full rounded-xs object-contain shadow-[0_12px_28px_rgba(28,25,23,0.14)]"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center rounded-sm border border-gm-border bg-gm-paper text-sm text-gm-ink-subtle">
                Sampul belum tersedia
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            {product.is_preorder ? (
              <span className="inline-flex items-center gap-1 rounded-sm bg-gm-ochre-soft px-2.5 py-1 text-xs font-semibold text-gm-ochre">
                <Clock className="h-3.5 w-3.5" />
                Pre-Order
              </span>
            ) : isOutOfStock ? (
              <span className="rounded-sm bg-gm-terracotta px-2.5 py-1 text-xs font-semibold text-white">
                Stok Habis
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-sm bg-gm-forest-soft px-2.5 py-1 text-xs font-semibold text-gm-forest">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Ready Stock
              </span>
            )}
            {discountPct > 0 && (
              <span className="rounded-sm bg-gm-terracotta-soft px-2.5 py-1 text-xs font-semibold text-gm-terracotta">
                Hemat {discountPct}%
              </span>
            )}
          </div>

          <h1 className="mt-3 font-serif text-2xl font-semibold leading-tight text-gm-ink sm:text-4xl">
            {product.name}
          </h1>

          {product.publisher && (
            <p className="mt-1.5 text-sm text-gm-ink-muted">
              Penerbit <span className="font-semibold text-gm-ink">{product.publisher}</span>
              {product.age_range ? ` · Usia ${product.age_range}` : ''}
            </p>
          )}

          <div className="mt-5 flex items-baseline gap-3 border-b border-gm-border pb-5">
            <span className="tabular-nums text-2xl font-bold text-gm-ink sm:text-3xl">
              {formatRupiah(effectivePrice)}
            </span>
            {discountPct > 0 && (
              <span className="tabular-nums text-base text-gm-ink-subtle line-through">
                {formatRupiah(product.price)}
              </span>
            )}
          </div>

          {product.is_preorder && (
            <div className="mt-5">
              <AlertBanner
                type="warning"
                title="Program Pre-Order (PO)"
                message={
                  product.preorder_estimate ||
                  'Judul ini menggunakan sistem Pre-Order. Estimasi kirim mengikuti jadwal resmi penerbit.'
                }
              />
            </div>
          )}

          {/* Aksi Pembelian */}
          <div className="mt-6 rounded-lg border border-gm-border bg-gm-surface p-5">
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <span className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-gm-ink-subtle">
                  Jumlah
                </span>
                <div className="mt-1.5 inline-flex items-center rounded-lg border border-gm-border-strong bg-gm-paper">
                  <button
                    type="button"
                    disabled={isOutOfStock || quantity <= 1}
                    onClick={() => handleQtyChange(quantity - 1)}
                    aria-label="Kurangi jumlah"
                    className="p-2.5 text-gm-ink hover:bg-gm-linen disabled:opacity-40 cursor-pointer"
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
                    className="tabular-nums w-14 bg-transparent text-center text-sm font-bold text-gm-ink focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={isOutOfStock || quantity >= maxStock}
                    onClick={() => handleQtyChange(quantity + 1)}
                    aria-label="Tambah jumlah"
                    className="p-2.5 text-gm-ink hover:bg-gm-linen disabled:opacity-40 cursor-pointer"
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
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-gm-forest bg-gm-surface px-5 py-3 text-sm font-semibold text-gm-forest transition hover:bg-gm-forest-soft disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Tambah ke Keranjang
                </button>
                <button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={handleBuyNow}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-gm-forest px-5 py-3 text-sm font-semibold text-white transition hover:bg-gm-forest-hover disabled:cursor-not-allowed disabled:bg-gm-border cursor-pointer"
                >
                  Beli Langsung
                </button>
              </div>
            </div>

            {qtyError && <p className="mt-2.5 text-xs font-semibold text-gm-terracotta">{qtyError}</p>}
          </div>

          {/* Deskripsi Buku */}
          <div className="mt-7 border-t border-gm-border pt-6">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-gm-ink-subtle">
              Tentang Buku / Produk Ini
            </h2>
            <p className="mt-3 max-w-[65ch] whitespace-pre-line text-[15px] leading-relaxed text-gm-ink-muted">
              {product.description}
            </p>
          </div>

          {/* Spesifikasi Cetak */}
          <div className="mt-7 border-t border-gm-border pt-6">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-gm-ink-subtle">
              Spesifikasi
            </h2>
            <dl className="mt-3 grid grid-cols-2 divide-y divide-gm-border border-b border-t border-gm-border text-sm sm:grid-cols-3">
              <div className="py-3 pr-4">
                <dt className="text-xs text-gm-ink-subtle">Rentang Usia</dt>
                <dd className="mt-0.5 font-semibold text-gm-ink">{product.age_range || '-'}</dd>
              </div>
              <div className="py-3 pr-4">
                <dt className="text-xs text-gm-ink-subtle">Penerbit</dt>
                <dd className="mt-0.5 font-semibold text-gm-ink">{product.publisher || '-'}</dd>
              </div>
              <div className="py-3 pr-4">
                <dt className="text-xs text-gm-ink-subtle">Format</dt>
                <dd className="mt-0.5 font-semibold text-gm-ink">{product.book_format || '-'}</dd>
              </div>
              <div className="py-3 pr-4">
                <dt className="text-xs text-gm-ink-subtle">Kategori</dt>
                <dd className="mt-0.5 font-semibold text-gm-ink">{product.category_name || '-'}</dd>
              </div>
              <div className="py-3 pr-4">
                <dt className="text-xs text-gm-ink-subtle">Berat</dt>
                <dd className="tabular-nums mt-0.5 font-semibold text-gm-ink">
                  {product.weight_gram || 300} gram
                </dd>
              </div>
              <div className="py-3 pr-4">
                <dt className="text-xs text-gm-ink-subtle">Kode SKU / Stok</dt>
                <dd className="mt-0.5 font-mono text-xs font-medium text-gm-ink">
                  {product.sku} ({maxStock})
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {Array.isArray(product.related_products) && product.related_products.length > 0 && (
        <section className="mt-16 border-t border-gm-border pt-12" aria-labelledby="related-heading">
          <div className="flex items-center justify-between">
            <h2 id="related-heading" className="font-serif text-2xl font-semibold text-gm-ink">
              Bacaan Serupa di Rak Ini
            </h2>
            <Link to="/catalog" className="inline-flex items-center gap-1 text-sm font-semibold text-gm-forest hover:underline">
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Katalog
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
            {product.related_products.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
