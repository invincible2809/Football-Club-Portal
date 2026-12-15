'use client';
/* eslint-disable @next/next/no-img-element */
import { useState } from 'react';

/** Badge image that removes itself if it fails to load, so the initials underneath show instead. */
export default function BadgeImage({ src, size }: { src: string; size: number }) {
  const [ok, setOk] = useState(true);
  if (!ok) return null;
  return (
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setOk(false)}
      ref={(el) => {
        // Catch images that already failed before React attached the handler.
        if (el && el.complete && el.naturalWidth === 0) setOk(false);
      }}
      className="absolute inset-0 h-full w-full bg-white object-contain"
    />
  );
}
