import { Star } from 'lucide-react';

export default function StarRating({ value = 0, onChange, size = 16, showValue = false }) {
  const stars = [1, 2, 3, 4, 5];
  return (
    <div className="flex items-center gap-1">
      {stars.map((star) => {
        const filled = star <= Math.round(value);
        if (!onChange) {
          return (
            <Star
              key={star}
              size={size}
              className={filled ? 'fill-orange text-orange' : 'text-orange/25'}
            />
          );
        }
        return (
          <button
            key={star}
            type="button"
            aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
            onClick={() => onChange(star)}
            className="rounded p-0.5 transition hover:scale-110"
          >
            <Star
              size={size + 8}
              className={filled ? 'fill-orange text-orange' : 'text-orange/30 hover:text-orange/60'}
            />
          </button>
        );
      })}
      {showValue && <span className="ml-1 text-sm font-semibold text-ink/70">{Number(value).toFixed(1)}</span>}
    </div>
  );
}
