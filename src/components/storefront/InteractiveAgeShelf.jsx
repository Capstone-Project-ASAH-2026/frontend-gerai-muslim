import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import ProductCard from './ProductCard.jsx';
import { fetchProducts } from '../../services/api.js';
import { AGE_RANGES } from '../../utils/formatters.js';

const STAGE_TABS = [
  {
    value: '',
    label: 'Semua Pilihan',
    guide: 'Campuran bacaan keluarga dan mainan edukasi yang paling sering dicari di toko Depok.',
  },
  {
    value: '0-3 Tahun',
    label: '0–3 Tahun',
    guide: 'Bayi & Balita: board book tebal tahan sobek, kontras warna jelas, dan pengenalan kata pertama.',
  },
  {
    value: '4-6 Tahun',
    label: '4–6 Tahun',
    guide: 'PAUD & TK: cerita adab harian, doa pendek, belajar huruf hijaiyah, dan kisah nabi bergambar.',
  },
  {
    value: '7-12 Tahun',
    label: '7–12 Tahun',
    guide: 'Usia SD: sirah nabawiyah, akidah dasar, ensiklopedia sains Islam, dan komik edukasi.',
  },
  {
    value: '13+ Tahun',
    label: '13+ Tahun',
    guide: 'Remaja: novel Islami, sejarah peradaban, dan pembentukan karakter muslim mandiri.',
  },
  {
    value: 'Parenting & Umum',
    label: 'Parenting',
    guide: 'Orang Tua & Guru: panduan pengasuhan Islami, sekolah keluarga, dan bahan ajar TPA.',
  },
];

export default function InteractiveAgeShelf({ initialProducts = [], parentLoading = false }) {
  const [activeAge, setActiveAge] = useState('');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const cacheRef = useRef({});

  useEffect(() => {
    if (activeAge === '') {
      setProducts(initialProducts.slice(0, 4));
    }
  }, [activeAge, initialProducts]);

  const handleSelectStage = async (stageValue) => {
    setActiveAge(stageValue);

    if (stageValue === '') {
      setProducts(initialProducts.slice(0, 4));
      return;
    }

    if (cacheRef.current[stageValue]) {
      setProducts(cacheRef.current[stageValue]);
      return;
    }

    setLoading(true);
    try {
      const res = await fetchProducts({ age: stageValue, limit: 4 });
      const items = res.data || [];
      cacheRef.current[stageValue] = items;
      setProducts(items);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const activeStage = STAGE_TABS.find((tab) => tab.value === activeAge) || STAGE_TABS[0];
  const catalogTarget = activeAge
    ? `/catalog?age=${encodeURIComponent(activeAge)}`
    : '/catalog';
  const showSkeleton = (activeAge === '' && parentLoading) || loading;

  return (
    <section className="border-b border-gm-border py-12 lg:py-16" aria-labelledby="age-shelf-heading">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-gm-ink-subtle">
            Saring Berdasarkan Tahap Tumbuh Kembang
          </p>
          <h2 id="age-shelf-heading" className="mt-1 font-serif text-2xl font-semibold text-gm-ink sm:text-3xl">
            Pilih Tahap Usia Anak
          </h2>
        </div>

        <Link
          to={catalogTarget}
          className="inline-flex items-center gap-1 text-sm font-semibold text-gm-forest hover:underline"
        >
          {activeAge ? `Lihat semua buku ${activeStage.label}` : 'Lihat seluruh katalog'}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Tab Bar Horizontal Interaktif */}
      <div
        role="tablist"
        aria-label="Filter tahap usia anak"
        className="mt-6 flex gap-1 overflow-x-auto border-b border-gm-border"
      >
        {STAGE_TABS.map((tab) => {
          const isActive = activeAge === tab.value;
          return (
            <button
              key={tab.value || 'all'}
              role="tab"
              aria-selected={isActive}
              type="button"
              onClick={() => handleSelectStage(tab.value)}
              className={`shrink-0 border-b-2 px-4 py-3 text-sm transition cursor-pointer ${
                isActive
                  ? 'border-gm-forest font-semibold text-gm-forest bg-gm-linen/50'
                  : 'border-transparent font-medium text-gm-ink-muted hover:text-gm-ink'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <p className="mt-4 text-sm text-gm-ink-muted">{activeStage.guide}</p>

      {/* Grid Produk Dinamis Sesuai Tab */}
      {showSkeleton ? (
        <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="space-y-3">
              <div className="aspect-[4/5] animate-pulse rounded-lg bg-gm-linen" />
              <div className="h-4 w-3/4 animate-pulse rounded-sm bg-gm-linen" />
              <div className="h-4 w-1/2 animate-pulse rounded-sm bg-gm-linen" />
            </div>
          ))}
        </div>
      ) : products.length > 0 ? (
        <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-lg border border-gm-border bg-gm-linen/50 p-6 text-sm text-gm-ink-muted">
          <p>
            Judul untuk jenjang <strong>{activeStage.label}</strong> dapat ditelusuri lengkap di halaman katalog.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {AGE_RANGES.map((age) => (
              <Link
                key={age.value}
                to={`/catalog?age=${encodeURIComponent(age.value)}`}
                className="rounded-sm border border-gm-border-strong bg-gm-surface px-3 py-1 text-xs font-semibold text-gm-ink hover:border-gm-forest hover:text-gm-forest"
              >
                {age.label} · {age.subtitle}
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
