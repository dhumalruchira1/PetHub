import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { formatPrice } from '../lib/api';

export default function Cart() {
  const { items, subtotal, shipping, total, updateQty, removeItem, clearCart, count } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  return (
    <>
      <PageHeader
        title="Shopping Cart"
        subtitle={`You have ${count} item${count === 1 ? '' : 's'} in your cart. Review quantities before checkout.`}
        breadcrumb={[{ label: 'Pet Shop', to: '/shop' }, { label: 'Cart' }]}
      />

      <section className="section pt-10">
        <div className="container-page">
          {items.length === 0 ? (
            <EmptyState
              icon={<ShoppingBag size={26} />}
              title="Your cart is empty"
              description="Browse food, toys and grooming essentials for your pet."
              actionLabel="Start shopping"
              actionTo="/shop"
            />
          ) : (
            <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
              <div className="space-y-3">
                {items.map((item) => (
                  <div key={item._id} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                    <img
                      src={item.image || '/images/hero.jpg'}
                      alt={item.name}
                      className="h-24 w-full rounded-2xl object-cover sm:w-24"
                    />
                    <div className="min-w-0 flex-1">
                      <Link to={`/shop/${item._id}`} className="font-display text-sm font-semibold hover:text-orange">
                        {item.name}
                      </Link>
                      <p className="mt-1 text-xs text-ink/45">{formatPrice(item.price)} each</p>
                    </div>
                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <div className="flex items-center rounded-full border border-orange/20">
                        <button
                          type="button"
                          onClick={() => updateQty(item._id, item.qty - 1)}
                          className="px-3 py-2 text-ink/60"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="w-7 text-center text-sm font-semibold">{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => updateQty(item._id, item.qty + 1)}
                          className="px-3 py-2 text-ink/60"
                          aria-label="Increase quantity"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <p className="w-20 text-right font-display text-sm font-bold">
                        {formatPrice(item.price * item.qty)}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeItem(item._id)}
                        aria-label={`Remove ${item.name}`}
                        className="rounded-full p-2 text-ink/35 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}

                <div className="flex justify-between pt-2">
                  <Link to="/shop" className="btn-outline btn-sm">
                    Continue shopping
                  </Link>
                  <button type="button" onClick={clearCart} className="text-xs font-semibold text-ink/45 hover:text-red-600">
                    Clear cart
                  </button>
                </div>
              </div>

              <aside className="card h-fit p-6">
                <h2 className="font-display text-lg font-semibold">Order summary</h2>
                <div className="mt-4 space-y-2.5 text-sm">
                  <div className="flex justify-between text-ink/60">
                    <span>Items ({count})</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-ink/60">
                    <span>Shipping</span>
                    <span>{shipping === 0 ? 'Free' : formatPrice(shipping)}</span>
                  </div>
                  <div className="flex justify-between border-t border-orange/10 pt-3 font-display text-base font-bold">
                    <span>Total</span>
                    <span className="text-orange-deep">{formatPrice(total)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(isAuthenticated ? '/checkout' : '/login', {
                    state: isAuthenticated ? undefined : { from: '/checkout' },
                  })}
                  className="btn-primary mt-5 w-full"
                >
                  {isAuthenticated ? 'Proceed to Checkout' : 'Login to checkout'} <ArrowRight size={16} />
                </button>
                <p className="mt-3 text-center text-[11px] text-ink/40">
                  This is a demo checkout. No real payment is processed.
                </p>
              </aside>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
