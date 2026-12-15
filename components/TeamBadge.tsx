import BadgeImage from './BadgeImage';

// An opponent's club badge (from FA Full-Time), drawn over a circle with the club's initials.
// If the badge is missing or fails to load, the initials show instead.
function initials(name: string) {
  const words = name
    .replace(/\b(U\d+|Under\s*\d+|FC|AFC|JFC|YFC|Juniors?|Youth|Football|Club|Academy)\b/gi, ' ')
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w));
  return (words.length > 1 ? words[0][0] + words[1][0] : (words[0] ?? '?').slice(0, 2)).toUpperCase();
}

export default function TeamBadge({ name, src, size = 24, className = '' }: { name: string; src: string | null; size?: number; className?: string }) {
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gray-200 align-middle font-display font-bold text-gray-600 dark:bg-gray-700 dark:text-gray-200 ${className}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.4) }}
      aria-hidden
    >
      {initials(name)}
      {src && <BadgeImage src={src} size={size} />}
    </span>
  );
}
