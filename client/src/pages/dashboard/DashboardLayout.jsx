import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Bell, CalendarCheck, HeartHandshake, LayoutDashboard, Package, PawPrint, Star, User } from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext.jsx';

const links = [
  { to: '/dashboard', label: 'My Profile', icon: User, end: true },
  { to: '/dashboard/pets', label: 'My Pets & Health', icon: PawPrint },
  { to: '/dashboard/appointments', label: 'My Appointments', icon: CalendarCheck },
  { to: '/dashboard/applications', label: 'My Adoption Applications', icon: HeartHandshake },
  { to: '/dashboard/orders', label: 'My Orders', icon: Package },
  { to: '/dashboard/reviews', label: 'My Reviews', icon: Star },
  { to: '/dashboard/notifications', label: 'Notifications', icon: Bell },
];

export default function DashboardLayout() {
  const { user } = useAuth();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    api
      .get('/users/notifications')
      .then(({ data }) => setUnread(data.length))
      .catch(() => {});
  }, []);

  return (
    <section className="bg-cream pb-16 pt-24">
      <div className="container-page">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-orange-deep">
              <LayoutDashboard size={14} /> My Dashboard
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold">Hello, {user?.name?.split(' ')[0]} 👋</h1>
            <p className="mt-1 text-sm text-ink/55">Manage your pets, bookings and requests in one place.</p>
          </div>
          <Link to="/book-appointment" className="btn-primary btn-sm">
            <CalendarCheck size={14} /> Book appointment
          </Link>
        </div>

        <div className="mt-7 grid gap-6 lg:grid-cols-[270px_1fr]">
          <aside className="card h-fit p-3 lg:sticky lg:top-24">
            <div className="mb-2 flex items-center gap-3 rounded-2xl bg-cream p-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-orange text-base font-bold text-white">
                {user?.name?.charAt(0)?.toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{user?.name}</p>
                <p className="truncate text-[11px] text-ink/45">{user?.email}</p>
              </div>
            </div>
            <nav className="no-scrollbar flex gap-1.5 overflow-x-auto lg:flex-col">
              {links.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `side-link shrink-0 ${isActive ? 'side-link-active' : ''}`
                  }
                >
                  <Icon size={16} />
                  <span className="whitespace-nowrap text-[13px]">{label}</span>
                  {label === 'Notifications' && unread > 0 && (
                    <span className="ml-auto hidden rounded-full bg-orange/15 px-1.5 text-[10px] font-bold text-orange-deep lg:block">
                      {unread}
                    </span>
                  )}
                </NavLink>
              ))}
            </nav>
          </aside>

          <div className="min-w-0">
            <Outlet />
          </div>
        </div>
      </div>
    </section>
  );
}
