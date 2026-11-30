import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Package, ReceiptText } from 'lucide-react';
import api, { formatDate, formatPrice, imageUrl } from '../../lib/api';
import Loader from '../../components/Loader.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/orders/mine')
      .then(({ data }) => setOrders(data))
      .catch(() => toast.error('Could not load your orders'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5">
      <div className="card flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <h2 className="font-display text-lg font-semibold">My Orders</h2>
          <p className="text-sm text-ink/55">Everything you have ordered from the PetHub shop.</p>
        </div>
        <Link to="/shop" className="btn-primary btn-sm">
          Continue shopping
        </Link>
      </div>

      {loading ? (
        <Loader label="Loading orders..." />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<Package size={26} />}
          title="No orders yet"
          description="Food, toys and grooming products are waiting in the shop."
          actionLabel="Visit the shop"
          actionTo="/shop"
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order._id} className="card overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-orange/10 bg-cream/60 px-5 py-3">
                <div className="flex items-center gap-2 text-xs text-ink/55">
                  <ReceiptText size={15} className="text-orange" />
                  <span className="font-semibold text-ink">{order.orderNumber}</span>
                  <span>· {formatDate(order.createdAt)}</span>
                </div>
                <StatusBadge status={order.status} />
              </div>

              <div className="space-y-3 p-5">
                {order.items.map((item, index) => (
                  <div key={`${item.product}-${index}`} className="flex items-center gap-3">
                    <img src={imageUrl(item.image)} alt={item.name} className="h-12 w-12 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{item.name}</p>
                      <p className="text-xs text-ink/45">
                        {formatPrice(item.price)} × {item.qty}
                      </p>
                    </div>
                    <p className="text-sm font-semibold">{formatPrice(item.price * item.qty)}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-orange/10 px-5 py-3 text-xs text-ink/55">
                <span>
                  Delivering to {order.shipping.fullName}, {order.shipping.city} ({order.shipping.pincode})
                </span>
                <span className="font-display text-sm font-bold text-orange-deep">
                  Total {formatPrice(order.total)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
