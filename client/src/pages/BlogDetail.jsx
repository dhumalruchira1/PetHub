import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CalendarDays, Clock, User } from 'lucide-react';
import api, { formatDate } from '../lib/api';
import Loader from '../components/Loader.jsx';
import BlogCard from '../components/BlogCard.jsx';
import { HEALTH_NOTICE } from '../lib/content.js';

export default function BlogDetail() {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get(`/blogs/${slug}`)
      .then(({ data }) => {
        if (!active) return;
        setBlog(data);
        return api.get('/blogs', { params: { category: data.category } });
      })
      .then((res) => {
        if (!active || !res) return;
        setRelated(res.data.filter((item) => item.slug !== slug).slice(0, 3));
      })
      .catch(() => active && setError('This article could not be found.'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) return <Loader full label="Loading article..." />;
  if (error || !blog) {
    return (
      <div className="container-page py-32 text-center">
        <p className="text-lg font-semibold">{error || 'Article not found'}</p>
        <Link to="/blog" className="btn-primary mt-5">
          Back to blog
        </Link>
      </div>
    );
  }

  return (
    <>
      <section className="pb-6 pt-28">
        <div className="container-page">
          <Link to="/blog" className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-deep hover:text-orange">
            <ArrowLeft size={14} /> All articles
          </Link>
          <div className="mt-4 max-w-3xl">
            <span className="badge-orange">{blog.category}</span>
            <h1 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-4xl">{blog.title}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-ink/50">
              <span className="flex items-center gap-1.5">
                <User size={13} className="text-orange" /> {blog.author}
              </span>
              <span className="flex items-center gap-1.5">
                <CalendarDays size={13} className="text-orange" /> {formatDate(blog.createdAt)}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock size={13} className="text-orange" /> {blog.readTime}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-16">
        <div className="container-page grid gap-8 lg:grid-cols-[1.7fr_1fr]">
          <article className="card overflow-hidden">
            <img src={blog.image || '/images/hero.jpg'} alt={blog.title} className="h-64 w-full object-cover sm:h-80" />
            <div className="p-6 sm:p-9">
              <p className="mb-5 rounded-2xl bg-orange-soft px-4 py-3 text-sm font-medium text-orange-deep">
                {blog.excerpt}
              </p>
              <div className="article-body">
                {blog.content.split('\n\n').map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
              <p className="mt-7 rounded-2xl bg-cream px-4 py-3 text-[11px] leading-relaxed text-ink/50">
                {HEALTH_NOTICE}
              </p>
            </div>
          </article>

          <aside className="space-y-4">
            <div className="card p-6">
              <h2 className="font-display text-lg font-semibold">Need personal advice?</h2>
              <p className="mt-2 text-sm text-ink/60">
                Book a consultation with a PetHub veterinarian or send our care team a message.
              </p>
              <Link to="/book-appointment" className="btn-primary btn-sm mt-4 w-full">
                Book an appointment <ArrowRight size={14} />
              </Link>
              <Link to="/contact" className="btn-outline btn-sm mt-2 w-full">
                Contact us
              </Link>
            </div>
            <div className="card p-6">
              <h2 className="font-display text-lg font-semibold">Free pet care assistant</h2>
              <p className="mt-2 text-sm text-ink/60">
                Tap the chat bubble in the corner to ask the PetHub Assistant a quick question about food,
                grooming or hygiene.
              </p>
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <div className="container-page mt-12">
            <h2 className="font-display text-2xl font-semibold">More on {blog.category.toLowerCase()}</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <BlogCard key={item._id} blog={item} />
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
}
