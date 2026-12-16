import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Lock, Mail, PawPrint } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../lib/api';
import GoogleAuthButton from '../components/GoogleAuthButton.jsx';

export default function Login() {
  const { login, googleLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      const target = location.state?.from || (user.role === 'admin' ? '/admin' : '/dashboard');
      navigate(target, { replace: true });
    } catch (err) {
      setError(err?.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async (credential) => {
    setError('');
    try {
      const data = await googleLogin(credential);
      const firstName = data.user.name.split(' ')[0];
      toast.success(data.isNewUser ? `Welcome to PetHub, ${firstName}!` : `Welcome back, ${firstName}!`);
      const target = location.state?.from || (data.user.role === 'admin' ? '/admin' : '/dashboard');
      navigate(target, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <section className="relative overflow-hidden bg-cream pb-16 pt-28">
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-orange/10 blur-3xl" />
      <div className="container-page grid items-center gap-10 lg:grid-cols-2">
        <div className="relative hidden lg:block">
          <img src="/images/hero.jpg" alt="Pet parent hugging a dog" className="w-full rounded-[2.5rem] object-cover shadow-card" />
          <div className="absolute bottom-6 left-6 right-6 rounded-2xl bg-white/95 p-4 backdrop-blur">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <PawPrint size={16} className="text-orange" /> One account for everything pet-related
            </p>
            <p className="mt-1 text-xs text-ink/55">
              Appointments, adoption applications, orders, pet health records and reminders.
            </p>
          </div>
        </div>

        <div className="card mx-auto w-full max-w-md p-7 sm:p-9">
          <span className="badge-orange">Welcome back</span>
          <h1 className="mt-3 font-display text-3xl font-bold">Login to PetHub</h1>
          <p className="mt-2 text-sm text-ink/55">Access your dashboard, bookings and orders.</p>

          {error && <p className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

          <div className="mt-6">
            <GoogleAuthButton text="signin_with" onCredential={handleGoogle} />
          </div>

          <div className="my-5 flex items-center gap-3 text-xs text-ink/40">
            <span className="h-px flex-1 bg-orange/10" />
            or use your email
            <span className="h-px flex-1 bg-orange/10" />
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="label" htmlFor="email">Email address</label>
              <div className="relative">
                <Mail size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/35" />
                <input
                  id="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                  className="input pl-11"
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="label" htmlFor="password">Password</label>
              <div className="relative">
                <Lock size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/35" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={form.password}
                  onChange={(event) => setForm({ ...form, password: event.target.value })}
                  className="input px-11"
                  placeholder="Your password"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-ink/40 hover:text-orange"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <Link to="/forgot-password" className="font-semibold text-orange hover:text-orange-deep">
                Forgot password?
              </Link>
              <Link to="/register" className="font-semibold text-ink/50 hover:text-orange">
                Create an account
              </Link>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <div className="mt-6 rounded-2xl bg-cream p-4 text-xs text-ink/60">
            <p className="font-semibold text-ink/75">Demo accounts</p>
            <p className="mt-1">Member: priya@example.com · User@123</p>
            <p>Admin: admin@pethub.com · Admin@123</p>
          </div>
        </div>
      </div>
    </section>
  );
}
