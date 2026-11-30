import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Lock, ShoppingBag } from 'lucide-react';
import api, { formatPrice, getErrorMessage } from '../lib/api';
import PageHeader from '../components/PageHeader.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function Checkout() {
  const { items, subtotal, shipping, total, clearCart, count } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [placing, setPlacing] = useState(false);
  const [form, setForm] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || '',
    pincode: '',
    paymentMethod: 'Cash on Delivery (Demo)',
  });

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const placeOrder = async (event) => {
    event.preventDefault();
    if (items.length === 0) return;
    setPlacing(true);
    try {
      const { data } = await api.post('/orders', {
        items: items.map((item) => ({ product: item._id, qty: item.qty })),
        shipping: {
          fullName: form.fullName,
          phone: form.phone,
          address: form.address,
          city: form.city,
          pincode: form.pincode,
        },
        paymentMethod: form.paymentMethod,
      });
      clearCart();
      toast.success(`Order ${data.orderNumber} placed successfully!`);
      navigate('/dashboard/orders');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setPlacing(false);
    }
  };

  if (items.length === 0) {
    return (
      <>
        <PageHeader title="Checkout" breadcrumb={[{ label: 'Cart', to: '/cart' }, { label: 'Checkout' }]} />
        <section className="section pt-10">
          <div className="container-page">
            <EmptyState
              icon={<ShoppingBag size={26} />}
              title="Nothing to check out"
              description="Add a few products to your cart first."
              actionLabel="Go to shop"
              actionTo="/shop"
            />
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Checkout"
        subtitle="This is a demo checkout — the order is saved in MongoDB, but no real payment is collected."
        breadcrumb={[{ label: 'Cart', to: '/cart' }, { label: 'Checkout' }]}
      />

      <section className="section pt-10">
        <div className="container-page grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <form onSubmit={placeOrder} className="card space-y-4 p-6 sm:p-7">
            <h2 className="font-display text-lg font-semibold">Delivery details</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="fullName">Full name *</label>
                <input id="fullName" required value={form.fullName} onChange={update('fullName')} className="input" />
              </div>
              <div>
                <label className="label" htmlFor="phone">Phone *</label>
                <input
                  id="phone"
                  required
                  pattern="[0-9+ ]{8,15}"
                  title="Enter a valid phone number"
                  value={form.phone}
                  onChange={update('phone')}
                  className="input"
                />
              </div>
            </div>

            <div>
              <label className="label" htmlFor="address">Address *</label>
              <textarea
                id="address"
                required
                rows={2}
                value={form.address}
                onChange={update('address')}
                className="input resize-none"
                placeholder="House / flat, street, area"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="city">City *</label>
                <input id="city" required value={form.city} onChange={update('city')} className="input" />
              </div>
              <div>
                <label className="label" htmlFor="pincode">Pincode *</label>
                <input
                  id="pincode"
                  required
                  inputMode="numeric"
                  pattern="[0-9]{5,6}"
                  title="5 or 6 digit pincode"
                  value={form.pincode}
                  onChange={update('pincode')}
                  className="input"
                />
              </div>
            </div>

            <div>
              <span className="label">Payment method</span>
              <div className="grid gap-2 sm:grid-cols-2">
                {['Cash on Delivery (Demo)', 'Card on delivery (Demo)'].map((method) => (
                  <label
                    key={method}
                    className={`flex cursor-pointer items-center gap-2 rounded-2xl border p-3 text-sm transition ${
                      form.paymentMethod === method
                        ? 'border-orange bg-orange-soft text-orange-deep'
                        : 'border-orange/15 text-ink/65'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method}
                      checked={form.paymentMethod === method}
                      onChange={update('paymentMethod')}
                      className="text-orange focus:ring-orange"
                    />
                    {method}
                  </label>
                ))}
              </div>
            </div>

            <button type="submit" disabled={placing} className="btn-primary w-full">
              {placing ? 'Placing order...' : `Place Order · ${formatPrice(total)}`}
            </button>
            <p className="flex items-center justify-center gap-1.5 text-[11px] text-ink/40">
              <Lock size={12} /> Demo only. No card details are collected.
            </p>
          </form>

          <aside className="card h-fit p-6">
            <h2 className="font-display text-lg font-semibold">Your order</h2>
            <div className="mt-4 space-y-3">
              {items.map((item) => (
                <div key={item._id} className="flex items-center gap-3">
                  <img src={item.image || '/images/hero.jpg'} alt={item.name} className="h-12 w-12 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{item.name}</p>
                    <p className="text-xs text-ink/45">Qty {item.qty}</p>
                  </div>
                  <p className="text-sm font-semibold">{formatPrice(item.price * item.qty)}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 space-y-2 border-t border-orange/10 pt-4 text-sm">
              <div className="flex justify-between text-ink/60">
                <span>Subtotal ({count} items)</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-ink/60">
                <span>Shipping</span>
                <span>{shipping === 0 ? 'Free' : formatPrice(shipping)}</span>
              </div>
              <div className="flex justify-between font-display text-base font-bold">
                <span>Total</span>
                <span className="text-orange-deep">{formatPrice(total)}</span>
              </div>
            </div>
            <Link to="/cart" className="mt-5 block text-center text-xs font-semibold text-orange">
              Edit cart
            </Link>
          </aside>
        </div>
      </section>
    </>
  );
}
