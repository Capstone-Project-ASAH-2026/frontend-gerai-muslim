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
        <div className="h-[210px] animate-pulse rounded-lg border border-gm-border bg-gm-linen sm:h-[260px]" />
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

  const ctaContent = (
    <span className="inline-flex items-center gap-2 rounded-lg bg-gm-paper px-4 py-2 text-xs font-semibold text-gm-forest transition hover:bg-gm-linen sm:text-sm">
      Lihat Selengkapnya
      <ArrowRight className="h-4 w-4" />
    </span>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className={`relative overflow-hidden rounded-lg border border-gm-border ${
          hasPhoto
            ? 'h-[220px] sm:h-[280px] lg:h-[320px] bg-gm-linen'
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
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/10" />
            <div className="absolute inset-0 flex flex-col justify-end p-5 text-white sm:p-8">
              <div className="max-w-2xl">
                <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-white/80">
                  Info &amp; Promo Gerai Muslim
                </p>
                <h2 className="mt-1.5 font-serif text-xl font-semibold leading-snug text-white sm:text-3xl">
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
                      {ctaContent}
                    </a>
                  ) : (
                    <Link to={targetUrl}>{ctaContent}</Link>
                  )}
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex min-h-[190px] flex-col justify-between p-6 sm:min-h-[220px] sm:flex-row sm:items-center sm:gap-8 sm:p-8">
            <div className="max-w-2xl">
              <p
                className={`text-[10px] font-semibold uppercase tracking-[0.1em] ${
                  activeIndex % 2 === 0 ? 'text-white/75' : 'text-gm-ochre'
                }`}
              >
                Info &amp; Promo Gerai Muslim
              </p>
              <h2 className="mt-1.5 font-serif text-xl font-semibold leading-snug sm:text-3xl">
                {current.title}
              </h2>
              {current.subtitle && (
                <p
                  className={`mt-2 max-w-xl text-xs leading-relaxed sm:text-sm ${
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
                  {activeIndex % 2 === 0 ? (
                    ctaContent
                  ) : (
                    <span className="inline-flex items-center gap-2 rounded-lg bg-gm-forest px-4 py-2 text-xs font-semibold text-white transition hover:bg-gm-forest-hover sm:text-sm">
                      Lihat Selengkapnya
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  )}
                </a>
              ) : (
                <Link to={targetUrl}>
                  {activeIndex % 2 === 0 ? (
                    ctaContent
                  ) : (
                    <span className="inline-flex items-center gap-2 rounded-lg bg-gm-forest px-4 py-2 text-xs font-semibold text-white transition hover:bg-gm-forest-hover sm:text-sm">
                      Lihat Selengkapnya
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  )}
                </Link>
              )}
            </div>
          </div>
        )}

        {banners.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Banner sebelumnya"
              className="absolute left-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-xs transition hover:bg-black/70 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Banner berikutnya"
              className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-xs transition hover:bg-black/70 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            <div className="absolute bottom-3 right-4 flex items-center gap-2 rounded-full bg-black/40 px-2.5 py-1 backdrop-blur-xs">
              <div className="flex items-center gap-1.5">
                {banners.map((b, idx) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Pilih banner ${idx + 1}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === activeIndex ? 'w-5 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'
                    }`}
                  />
                ))}
              </div>
              <span className="tabular-nums text-[10px] font-semibold text-white/90">
                {activeIndex + 1}/{banners.length}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
