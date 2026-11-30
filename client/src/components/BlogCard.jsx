import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, Clock } from 'lucide-react';
import { formatDate } from '../lib/api';

export default function BlogCard({ blog }) {
  return (
    <article className="card card-hover group flex flex-col overflow-hidden">
      <Link to={`/blog/${blog.slug}`} className="relative block h-44 overflow-hidden">
        <img
          src={blog.image || '/images/hero.jpg'}
          alt={blog.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-orange-deep">
          {blog.category}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-base font-semibold leading-snug">
          <Link to={`/blog/${blog.slug}`} className="transition hover:text-orange">
            {blog.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink/55">{blog.excerpt}</p>
        <div className="mt-auto flex items-center gap-3 pt-4 text-[11px] text-ink/45">
          <span className="flex items-center gap-1">
            <CalendarDays size={12} /> {formatDate(blog.createdAt)}
          </span>
          <span className="flex items-center gap-1">
            <Clock size={12} /> {blog.readTime}
          </span>
        </div>
        <Link
          to={`/blog/${blog.slug}`}
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-orange hover:gap-2.5"
        >
          Read More <ArrowRight size={15} />
        </Link>
      </div>
    </article>
  );
}
