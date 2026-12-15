'use client';
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from 'react';
import type { Photo } from '@/lib/data';

/** Cross-fading banner photos. Stays on the first photo for people who prefer reduced motion; has a pause button. */
export default function HeroSlides({ photos, interval = 6000 }: { photos: Photo[]; interval?: number }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (photos.length < 2 || paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % photos.length), interval);
    return () => clearInterval(t);
  }, [photos.length, paused, interval]);
  return (
    <>
      <div className="absolute inset-0" aria-hidden>
        {photos.map((p, n) => (
          <img
            key={p.src}
            src={p.src}
            alt=""
            loading={n === 0 ? 'eager' : 'lazy'}
            fetchPriority={n === 0 ? 'high' : 'low'}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${n === i ? 'opacity-100' : 'opacity-0'}`}
          />
        ))}
      </div>
      {/* Keep the text readable whatever the photo. */}
      <div className="absolute inset-0 bg-lion-blueDark/80 md:bg-transparent md:bg-gradient-to-r md:from-lion-blueDark md:via-lion-blueDark/80 md:to-lion-blueDark/20" aria-hidden />
      <div className="absolute inset-x-0 bottom-0 h-2 bg-gradient-to-r from-lion-red via-lion-gold to-lion-blue" aria-hidden />
      <p className="sr-only">{photos[i]?.alt}</p>
      {photos.length > 1 && (
        <div className="absolute bottom-5 right-4 z-10 flex items-center gap-2">
          {photos.map((p, n) => (
            <button
              key={p.src}
              type="button"
              onClick={() => setI(n)}
              aria-label={`Show photo ${n + 1} of ${photos.length}`}
              aria-current={n === i}
              className={`h-2.5 rounded-full transition-all ${n === i ? 'w-6 bg-lion-gold' : 'w-2.5 bg-white/60 hover:bg-white'}`}
            />
          ))}
          <button
            type="button"
            onClick={() => setPaused((v) => !v)}
            className="ml-2 rounded-full bg-black/40 px-3 py-1 text-xs font-semibold text-white hover:bg-black/60"
            aria-pressed={paused}
          >
            {paused ? 'Play' : 'Pause'}
          </button>
        </div>
      )}
    </>
  );
}
