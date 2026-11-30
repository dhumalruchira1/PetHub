import { useEffect, useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import api from '../lib/api';
import PageHeader from '../components/PageHeader.jsx';
import BlogCard from '../components/BlogCard.jsx';
import Loader from '../components/Loader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { BLOG_CATEGORIES } from '../lib/content.js';

export default function Blog() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    const timer = setTimeout(() => {
      api
        .get('/blogs', { params: { category, search: search || undefined } })
        .then(({ data }) => active && setBlogs(data))
        .catch(() => active && setError('Could not load articles. Please try again.'))
        .finally(() => active && setLoading(false));
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [category, search]);

  return (
    <>
      <PageHeader
        title="Pet Care Blog"
        subtitle="Practical guides on health, grooming, nutrition and daily care for dogs, cats, birds, rabbits and small pets — written by the PetHub care team."
        breadcrumb={[{ label: 'Blog' }]}
      >
        <span className="badge-orange mt-5">
          <BookOpen size={13} /> {blogs.length} article{blogs.length === 1 ? '' : 's'}
        </span>
      </PageHeader>

      <section className="section pt-10">
        <div className="container-page">
          <div className="card p-5 sm:p-6">
            <div className="relative">
              <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/35" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search articles..."
                className="input pl-11"
                aria-label="Search articles"
              />
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setCategory('all')}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  category === 'all' ? 'bg-orange text-white' : 'bg-orange-soft text-orange-deep hover:bg-orange/20'
                }`}
              >
                All topics
              </button>
              {BLOG_CATEGORIES.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setCategory(option)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                    category === option ? 'bg-orange text-white' : 'bg-orange-soft text-orange-deep hover:bg-orange/20'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8">
            {loading ? (
              <Loader label="Loading articles..." />
            ) : error ? (
              <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>
            ) : blogs.length === 0 ? (
              <EmptyState
                icon={<BookOpen size={26} />}
                title="No articles found"
                description="Try another topic or clear the search."
                actionLabel="Clear filters"
                onAction={() => {
                  setSearch('');
                  setCategory('all');
                }}
              />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {blogs.map((blog) => (
                  <BlogCard key={blog._id} blog={blog} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
