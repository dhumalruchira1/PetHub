import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Check, ShoppingCart, Star, Truck } from 'lucide-react';
import api, { formatPrice } from '../lib/api';
import Loader from '../components/Loader.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [qty, setQty] = useState(1);
  const { addItem } = useCart();

  useEffect(() => {
    let active = true;
    api
      .get(`/products/${id}`)
      .then(({ data }) => active && setProduct(data))
      .catch(() => active && setError('This product could not be found.'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <Loader full label="Loading product..." />;
  if (error || !product) {
    return (
      <div className="container-page py-32 text-center">
        <p className="text-lg font-semibold">{error || 'Product not found'}</p>
        <Link to="/shop" className="btn-primary mt-5">
          Back to shop
        </Link>
      </div>
    );
  }

  return (
    <section className="bg-cream pb-16 pt-28">
      <div className="container-page">
        <Link to="/shop" className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-deep hover:text-orange">
          <ArrowLeft size={14} /> Back to shop
        </Link>

        <div className="mt-5 grid gap-8 lg:grid-cols-2">
          <img
            src={product.image || '/images/hero.jpg'}
            alt={product.name}
            className="h-80 w-full rounded-[2rem] object-cover shadow-card sm:h-[420px]"
          />

          <div>
            <span className="badge-orange">{product.category}</span>
            <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">{product.name}</h1>
            <div className="mt-3 flex items-center gap-2 text-sm text-ink/55">
              <Star size={15} className="fill-orange text-orange" />
              {product.rating.toFixed(1)} rating · {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </div>

            <div className="mt-5 flex items-baseline gap-3">
              <span className="font-display text-3xl font-bold text-orange-deep">{formatPrice(product.price)}</span>
              {product.oldPrice > product.price && (
                <span className="text-base text-ink/35 line-through">{formatPrice(product.oldPrice)}</span>
              )}
            </div>

            <p className="mt-5 text-sm leading-relaxed text-ink/65">{product.description}</p>

            <ul className="mt-5 space-y-2 text-sm text-ink/60">
              {['Ships within 2-4 working days', 'Free delivery on orders above ₹999', 'Demo checkout — no real payment is taken'].map(
                (item) => (
                  <li key={item} className="flex items-center gap-2">
                    <Check size={15} className="text-orange" /> {item}
                  </li>
                )
              )}
            </ul>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-full border border-orange/20 bg-white">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-4 py-2.5 text-lg text-ink/60"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="w-8 text-center text-sm font-semibold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(product.stock || 99, q + 1))}
                  className="px-4 py-2.5 text-lg text-ink/60"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
              <button
                type="button"
                disabled={product.stock === 0}
                onClick={() => {
                  addItem(product, qty);
                  toast.success(`${qty} × ${product.name} added to cart`);
                }}
                className="btn-primary"
              >
                <ShoppingCart size={16} /> Add to Cart
              </button>
              <Link to="/cart" className="btn-outline">
                View cart
              </Link>
            </div>

            <div className="mt-6 flex items-center gap-2 rounded-2xl bg-white p-4 text-xs text-ink/55">
              <Truck size={16} className="text-orange" />
              Delivered by PetHub · Brand: {product.brand}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
