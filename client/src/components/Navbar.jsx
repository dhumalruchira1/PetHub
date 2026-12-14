import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Bell, CalendarCheck, LayoutDashboard, LogOut, Menu, ShoppingBag, User, X, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import Logo from './Logo.jsx';

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/pet-types', label: 'Pet Types' },
  { to: '/services', label: 'Services' },
  { to: '/adoption', label: 'Adoption' },
  { to: '/shop', label: 'Pet Shop' },
  { to: '/about', label: 'About Us' },
  { to: '/blog', label: 'Blog' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { count } = useCart();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navClass = ({ isActive }) =>
    `relative py-2 text-[13.5px] font-medium transition hover:text-orange ${
      isActive ? 'text-orange' : 'text-ink/75'
    }`;

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b transition-all duration-300 ${
        scrolled
          ? 'border-orange/10 bg-white/95 shadow-[0_10px_30px_-24px_rgba(34,34,34,0.45)] backdrop-blur'
          : 'border-transparent bg-white/90 backdrop-blur'
      }`}
    >
      <div className="container-page flex h-[76px] items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-5 lg:flex xl:gap-6">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={navClass}>
              {({ isActive }) => (
                <>
                  {link.label}
                  {isActive && (
                    <span className="absolute -bottom-0.5 left-1/2 h-[3px] w-6 -translate-x-1/2 rounded-full bg-orange" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/cart"
            className="relative hidden rounded-full p-2.5 text-ink/70 transition hover:bg-orange-soft hover:text-orange-deep sm:block"
            aria-label="Shopping cart"
          >
            <ShoppingBag size={19} />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-orange px-1 text-[10px] font-bold text-white">
                {count}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-orange/15 bg-white py-1.5 pl-1.5 pr-3 transition hover:border-orange/40"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-soft text-sm font-bold text-orange-deep">
                  {user?.name?.charAt(0)?.toUpperCase() || 'P'}
                </span>
                <span className="max-w-[90px] truncate text-xs font-semibold text-ink/80">
                  {user?.name?.split(' ')[0]}
                </span>
                <ChevronDown size={14} className="text-ink/40" />
              </button>

              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 z-20 mt-2 w-56 overflow-hidden rounded-2xl border border-orange/10 bg-white p-2 shadow-card">
                    <div className="px-3 py-2">
                      <p className="truncate text-sm font-semibold">{user?.name}</p>
                      <p className="truncate text-xs text-ink/50">{user?.email}</p>
                    </div>
                    <Link to="/dashboard" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink/75 hover:bg-orange-soft hover:text-orange-deep">
                      <User size={15} /> My Dashboard
                    </Link>
                    <Link to="/dashboard/appointments" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink/75 hover:bg-orange-soft hover:text-orange-deep">
                      <CalendarCheck size={15} /> My Appointments
                    </Link>
                    <Link to="/dashboard/notifications" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink/75 hover:bg-orange-soft hover:text-orange-deep">
                      <Bell size={15} /> Notifications
                    </Link>
                    {isAdmin && (
                      <Link to="/admin" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink/75 hover:bg-orange-soft hover:text-orange-deep">
                        <LayoutDashboard size={15} /> Admin Dashboard
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut size={15} /> Logout
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-1.5 sm:flex">
              <Link
                to="/login"
                className="rounded-full px-3 py-2 text-sm font-semibold text-ink/75 transition hover:text-orange"
              >
                Login
              </Link>
              <Link to="/register" className="btn-outline !px-4 !py-2.5 !text-[13px]">
                Register
              </Link>
            </div>
          )}

          <Link to="/book-appointment" className="btn-primary hidden !px-4 !py-2.5 !text-[13px] sm:inline-flex">
            <CalendarCheck size={16} /> Book Now
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="rounded-full p-2.5 text-ink/70 transition hover:bg-orange-soft lg:hidden"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-orange/10 bg-white lg:hidden">
          <div className="container-page grid gap-1 py-4">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    isActive ? 'bg-orange-soft text-orange-deep' : 'text-ink/75 hover:bg-cream'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <Link to="/cart" className="rounded-xl px-3 py-2.5 text-sm font-medium text-ink/75 hover:bg-cream">
              Shopping Cart {count > 0 ? `(${count})` : ''}
            </Link>
            <div className="mt-3 grid gap-2 border-t border-orange/10 pt-3">
              {isAuthenticated ? (
                <>
                  <Link to="/dashboard" className="btn-outline w-full">
                    My Dashboard
                  </Link>
                  {isAdmin && (
                    <Link to="/admin" className="btn-soft w-full">
                      Admin Dashboard
                    </Link>
                  )}
                  <button type="button" onClick={handleLogout} className="btn-dark w-full">
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn-outline w-full">
                    Login
                  </Link>
                  <Link to="/register" className="btn-outline w-full">
                    Register
                  </Link>
                </>
              )}
              <Link to="/book-appointment" className="btn-primary w-full">
                <CalendarCheck size={16} /> Book Now
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
