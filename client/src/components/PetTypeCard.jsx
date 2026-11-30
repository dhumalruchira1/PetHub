import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function PetTypeCard({ category }) {
  return (
    <article className="card card-hover group overflow-hidden">
      <div className="relative h-44 overflow-hidden">
        <img
          src={category.image || '/images/hero.jpg'}
          alt={category.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-sm shadow-sm">
          {category.emoji}
        </span>
      </div>
      <div className="p-5">
        <h3 className="font-display text-lg font-semibold">
          {category.name}
          <span className="ml-1.5 text-base">{category.emoji}</span>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink/55">{category.tagline}</p>
        <Link
          to={`/pet-types/${category.slug}`}
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-orange transition group-hover:gap-2.5"
        >
          Explore More <ArrowRight size={15} />
        </Link>
      </div>
    </article>
  );
}
