import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

function isCustomBannerImage(url) {
  if (!url || typeof url !== 'string') return false;
  return !url.includes('placehold.co');
}

export default function PromoBannerCarousel({ banners = [], loading = false }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (activeIndex >= banners.length) {
      setActiveIndex(0);
    }
  }, [banners.length, activeIndex]);

  useEffect(() => {
    if (banners.length <= 1 || paused) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % banners.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [banners.length, paused]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <div className="aspect-[16/8] w-full animate-pulse rounded-lg border border-gm-border bg-gm-linen sm:aspect-[16/6] lg:aspect-[16/5]" />
      </div>
    );
  }

  if (!banners || banners.length === 0) {
    return null;
  }

  const current = banners[activeIndex] || banners[0];
  const hasPhoto = isCustomBannerImage(current.image_url);
  const targetUrl = current.target_url || '/catalog';
  const isExternal = /^https?:\/\//i.test(targetUrl);

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % banners.length);
  };

  const ctaButtonLight = (
    <span className="inline-flex items-center gap-2 rounded-lg bg-gm-paper px-4 py-2 text-xs font-semibold text-gm-forest transition hover:bg-gm-linen sm:text-sm">
      Lihat Selengkapnya
      <ArrowRight className="h-4 w-4" />
    </span>
  );

  const ctaButtonForest = (
    <span className="inline-flex items-center gap-2 rounded-lg bg-gm-forest px-4 py-2 text-xs font-semibold text-white transition hover:bg-gm-forest-hover sm:text-sm">
      Lihat Selengkapnya
      <ArrowRight className="h-4 w-4" />
    </span>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className={`relative aspect-[16/8] w-full overflow-hidden rounded-lg border border-gm-border sm:aspect-[16/6] lg:aspect-[16/5] ${
          hasPhoto
            ? 'bg-[#14261E]'
            : activeIndex % 2 === 0
            ? 'bg-gm-forest text-white'
            : 'bg-gm-ochre-soft text-gm-ink'
        }`}
      >
        {hasPhoto ? (
          <>
            <img
              src={current.image_url}
              alt={current.title}
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#14261E]/92 via-[#14261E]/60 to-transparent" />
            <div className="absolute inset-0 flex items-center p-5 text-white sm:p-8 lg:p-12">
              <div className="max-w-xl pr-8 sm:pr-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-white/80 sm:text-[11px]">
                  Info &amp; Promo Gerai Muslim
                </p>
                <h2 className="mt-1.5 font-serif text-lg font-semibold leading-snug text-white sm:text-2xl lg:text-[2rem]">
                  {current.title}
                </h2>
                {current.subtitle && (
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-white/90 sm:text-sm">
                    {current.subtitle}
                  </p>
                )}
                <div className="mt-4">
                  {isExternal ? (
                    <a href={targetUrl} target="_blank" rel="noreferrer">
                      {ctaButtonLight}
                    </a>
                  ) : (
                    <Link to={targetUrl}>{ctaButtonLight}</Link>
                  )}
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex h-full flex-col justify-center p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:p-8 lg:p-12">
            <div className="max-w-xl">
              <p
                className={`text-[10px] font-semibold uppercase tracking-[0.1em] sm:text-[11px] ${
                  activeIndex % 2 === 0 ? 'text-white/75' : 'text-gm-ochre'
                }`}
              >
                Info &amp; Promo Gerai Muslim
              </p>
              <h2 className="mt-1.5 font-serif text-lg font-semibold leading-snug sm:text-2xl lg:text-[2rem]">
                {current.title}
              </h2>
              {current.subtitle && (
                <p
                  className={`mt-1.5 line-clamp-2 max-w-xl text-xs leading-relaxed sm:text-sm ${
                    activeIndex % 2 === 0 ? 'text-white/85' : 'text-gm-ink-muted'
                  }`}
                >
                  {current.subtitle}
                </p>
              )}
            </div>

            <div className="mt-4 shrink-0 sm:mt-0">
              {isExternal ? (
                <a href={targetUrl} target="_blank" rel="noreferrer">
                  {activeIndex % 2 === 0 ? ctaButtonLight : ctaButtonForest}
                </a>
              ) : (
                <Link to={targetUrl}>
                  {activeIndex % 2 === 0 ? ctaButtonLight : ctaButtonForest}
                </Link>
              )}
            </div>
          </div>
        )}

        {/* Control Pill di Pojok Kanan Bawah agar Tidak Menimpa Teks */}
        {banners.length > 1 && (
          <div className="absolute bottom-3 right-3 flex items-center gap-2 rounded-full bg-black/55 px-2.5 py-1.5 text-white backdrop-blur-xs sm:bottom-4 sm:right-5">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Banner sebelumnya"
              className="flex h-6 w-6 items-center justify-center rounded-full transition hover:bg-white/20 cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>

            <div className="flex items-center gap-1.5 px-1">
              {banners.map((b, idx) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Pilih banner ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === activeIndex ? 'w-4 bg-white' : 'w-1.5 bg-white/50 hover:bg-white/80'
                  }`}
                />
              ))}
            </div>

            <span className="tabular-nums text-[10px] font-semibold text-white/90">
              {activeIndex + 1}/{banners.length}
            </span>

            <button
              type="button"
              onClick={goNext}
              aria-label="Banner berikutnya"
              className="flex h-6 w-6 items-center justify-center rounded-full transition hover:bg-white/20 cursor-pointer"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
