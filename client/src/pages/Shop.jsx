import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, ShoppingBag, ShoppingCart, Star, Truck } from 'lucide-react';
import api, { formatPrice } from '../lib/api';
import PageHeader from '../components/PageHeader.jsx';
import Loader from '../components/Loader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useCart } from '../context/CartContext.jsx';
import { SHOP_CATEGORIES } from '../lib/content.js';

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('newest');
  const { addItem, count } = useCart();

  useEffect(() => {
    let active = true;
    setLoading(true);
    const timer = setTimeout(() => {
      api
        .get('/products', { params: { category, search: search || undefined, sort } })
        .then(({ data }) => active && setProducts(data))
        .catch(() => active && setError('Could not load products. Please try again.'))
        .finally(() => active && setLoading(false));
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [category, search, sort]);

  const handleAdd = (product) => {
    if (product.stock < 1) {
      toast.error('This product is out of stock');
      return;
    }
    addItem(product);
    toast.success(`${product.name} added to your cart`);
  };

  return (
    <>
      <PageHeader
        title="Pet Shop"
        subtitle="Food, toys, accessories and grooming essentials — chosen by our care team and delivered to your door. Prices include the demo checkout that ships with this project."
        breadcrumb={[{ label: 'Pet Shop' }]}
      >
        <div className="mt-6 flex flex-wrap gap-3">
          <span className="badge-orange">
            <Truck size={13} /> Free delivery over ₹999
          </span>
          <Link to="/cart" className="badge-green">
            <ShoppingCart size={13} /> {count} item{count === 1 ? '' : 's'} in cart
          </Link>
        </div>
      </PageHeader>

      <section className="section pt-10">
        <div className="container-page">
          <div className="card p-5 sm:p-6">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="relative flex-1">
                <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/35" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search products..."
                  className="input pl-11"
                  aria-label="Search products"
                />
              </div>
              <select value={sort} onChange={(event) => setSort(event.target.value)} className="input lg:w-52">
                <option value="newest">Newest first</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="rating">Top rated</option>
              </select>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setCategory('all')}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  category === 'all' ? 'bg-orange text-white' : 'bg-orange-soft text-orange-deep hover:bg-orange/20'
                }`}
              >
                All products
              </button>
              {SHOP_CATEGORIES.map((option) => (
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
              <Loader label="Loading products..." />
            ) : error ? (
              <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>
            ) : products.length === 0 ? (
              <EmptyState
                icon={<ShoppingBag size={26} />}
                title="No products found"
                description="Try a different search term or category."
                actionLabel="Clear filters"
                onAction={() => {
                  setSearch('');
                  setCategory('all');
                }}
              />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {products.map((product) => (
                  <article key={product._id} className="card card-hover group flex flex-col overflow-hidden">
                    <Link to={`/shop/${product._id}`} className="relative block h-44 overflow-hidden bg-cream">
                      <img
                        src={product.image || '/images/hero.jpg'}
                        alt={product.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      {product.oldPrice > product.price && (
                        <span className="absolute left-3 top-3 badge-orange">
                          {Math.round((1 - product.price / product.oldPrice) * 100)}% off
                        </span>
                      )}
                      {product.stock === 0 && (
                        <span className="absolute inset-0 flex items-center justify-center bg-ink/45 text-sm font-semibold text-white">
                          Out of stock
                        </span>
                      )}
                    </Link>
                    <div className="flex flex-1 flex-col p-4">
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-orange-deep/70">
                        {product.category}
                      </span>
                      <h3 className="mt-1 line-clamp-2 font-display text-sm font-semibold leading-snug">
                        <Link to={`/shop/${product._id}`} className="hover:text-orange">
                          {product.name}
                        </Link>
                      </h3>
                      <div className="mt-1.5 flex items-center gap-1 text-[11px] text-ink/45">
                        <Star size={12} className="fill-orange text-orange" /> {product.rating.toFixed(1)} · {product.stock} in stock
                      </div>
                      <div className="mt-3 flex items-baseline gap-2">
                        <span className="font-display text-base font-bold">{formatPrice(product.price)}</span>
                        {product.oldPrice > product.price && (
                          <span className="text-xs text-ink/35 line-through">{formatPrice(product.oldPrice)}</span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAdd(product)}
                        disabled={product.stock === 0}
                        className="btn-primary btn-sm mt-3 w-full"
                      >
                        <ShoppingCart size={14} /> Add to Cart
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
