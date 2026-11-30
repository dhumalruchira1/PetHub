import { Link } from 'react-router-dom';

export default function Logo({ compact = false, light = false }) {
  return (
    <Link to="/" className="group flex items-center gap-3">
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange text-white shadow-soft transition group-hover:rotate-6">
        <svg viewBox="0 0 64 64" className="h-6 w-6" fill="currentColor" aria-hidden="true">
          <ellipse cx="24" cy="23" rx="6" ry="8" />
          <ellipse cx="40" cy="23" rx="6" ry="8" />
          <ellipse cx="13" cy="34" rx="5" ry="6.5" />
          <ellipse cx="51" cy="34" rx="5" ry="6.5" />
          <path d="M32 32c8 0 14 6 14 12 0 5-4 8-9 8-2 0-3.5-1-5-1s-3 1-5 1c-5 0-9-3-9-8 0-6 6-12 14-12z" />
        </svg>
      </span>
      {!compact && (
        <span className="leading-tight">
          <span className={`block font-display text-xl font-bold ${light ? 'text-white' : 'text-ink'}`}>
            Pet<span className="text-orange">Hub</span>
          </span>
          <span className={`block text-[11px] font-medium ${light ? 'text-white/70' : 'text-ink/50'}`}>
            Happy Pets, Happy Life
          </span>
        </span>
      )}
    </Link>
  );
}
