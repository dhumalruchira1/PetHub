import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  CalendarCheck,
  FileText,
  LayoutDashboard,
  Mail,
  Package,
  PawPrint,
  ShoppingBag,
  Star,
  Stethoscope,
  Users,
  HeartHandshake,
  ClipboardList,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

const links = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/categories', label: 'Pet Categories', icon: PawPrint },
  { to: '/admin/adoption', label: 'Adoption Pets', icon: HeartHandshake },
  { to: '/admin/applications', label: 'Applications', icon: ClipboardList },
  { to: '/admin/doctors', label: 'Doctors', icon: Stethoscope },
  { to: '/admin/appointments', label: 'Appointments', icon: CalendarCheck },
  { to: '/admin/products', label: 'Products', icon: ShoppingBag },
  { to: '/admin/orders', label: 'Orders', icon: Package },
  { to: '/admin/blogs', label: 'Blogs', icon: FileText },
  { to: '/admin/reviews', label: 'Reviews', icon: Star },
  { to: '/admin/messages', label: 'Messages', icon: Mail },
];

export default function AdminLayout() {
  const { user } = useAuth();

  return (
    <section className="bg-cream pb-16 pt-24">
      <div className="container-page">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-orange-deep">
              <LayoutDashboard size={14} /> Administration
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold">Admin Dashboard</h1>
            <p className="mt-1 text-sm text-ink/55">
              Signed in as {user?.name} · Full control over every PetHub module.
            </p>
          </div>
          <Link to="/" className="btn-outline btn-sm">
            View website
          </Link>
        </div>

        <div className="mt-7 grid gap-6 lg:grid-cols-[270px_1fr]">
          <aside className="card h-fit p-3 lg:sticky lg:top-24">
            <nav className="no-scrollbar flex gap-1.5 overflow-x-auto lg:flex-col">
              {links.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) => `side-link shrink-0 ${isActive ? 'side-link-active' : ''}`}
                >
                  <Icon size={16} />
                  <span className="whitespace-nowrap text-[13px]">{label}</span>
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
