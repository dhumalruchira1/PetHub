import { Link } from 'react-router-dom';
import { PawPrint } from 'lucide-react';

export default function NotFound() {
  return (
    <section className="container-page flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-orange-soft text-orange">
        <PawPrint size={34} />
      </span>
      <h1 className="mt-6 font-display text-5xl font-bold">404</h1>
      <p className="mt-3 max-w-md text-sm text-ink/60">
        This page has wandered off like a curious kitten. Let&apos;s get you back to familiar ground.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-primary">
          Back to homepage
        </Link>
        <Link to="/services" className="btn-outline">
          Browse services
        </Link>
      </div>
    </section>
  );
}
