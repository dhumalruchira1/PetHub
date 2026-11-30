import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function PageHeader({ title, subtitle, breadcrumb = [], children }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-orange-soft via-cream to-cream pb-10 pt-28 sm:pb-14 sm:pt-32">
      <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-orange/10 blur-2xl" />
      <div className="pointer-events-none absolute -left-10 bottom-0 h-40 w-40 rounded-full bg-orange/10 blur-2xl" />
      <div className="container-page relative">
        <nav className="mb-4 flex flex-wrap items-center gap-1 text-xs font-medium text-ink/50">
          <Link to="/" className="hover:text-orange">
            Home
          </Link>
          {breadcrumb.map((crumb) => (
            <span key={crumb.label} className="flex items-center gap-1">
              <ChevronRight size={12} />
              {crumb.to ? (
                <Link to={crumb.to} className="hover:text-orange">
                  {crumb.label}
                </Link>
              ) : (
                <span className="text-orange">{crumb.label}</span>
              )}
            </span>
          ))}
        </nav>
        <h1 className="font-display text-3xl font-bold sm:text-4xl lg:text-[42px]">{title}</h1>
        {subtitle && <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink/60">{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}
