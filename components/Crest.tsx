/* eslint-disable @next/next/no-img-element */
// Club badge (shield). `size` is the height; the width follows the badge's shape.
export default function Crest({ size = 48, className = '' }: { size?: number; className?: string }) {
  return (
    <picture>
      <source srcSet="/images/crest.webp" type="image/webp" />
      <img
        src="/images/crest.png"
        alt="Castle Bromwich Lions FC badge"
        width={Math.round((size * 555) / 600)}
        height={size}
        className={`drop-shadow ${className}`}
      />
    </picture>
  );
}
