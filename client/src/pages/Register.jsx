import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CheckCircle2, PawPrint } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../lib/api';
import GoogleAuthButton from '../components/GoogleAuthButton.jsx';

const initialForm = { name: '', email: '', phone: '', city: '', password: '', confirm: '' };

export default function Register() {
  const { register, googleLogin } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value });

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 3) next.name = 'Enter your full name (at least 3 characters).';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address.';
    if (!/^[0-9+\-\s]{8,15}$/.test(form.phone)) next.phone = 'Enter a valid phone number.';
    if (form.password.length < 6) next.password = 'Password must be at least 6 characters.';
    if (form.password !== form.confirm) next.confirm = 'Passwords do not match.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone,
        city: form.city,
        password: form.password,
      });
      toast.success('Account created. Welcome to PetHub!');
      navigate('/dashboard', { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async (credential) => {
    setSubmitting(true);
    try {
      const data = await googleLogin(credential);
      const firstName = data.user.name.split(' ')[0];
      toast.success(data.isNewUser ? `Account created. Welcome to PetHub, ${firstName}!` : `Welcome back, ${firstName}!`);
      navigate(data.user.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="bg-cream pb-16 pt-28">
      <div className="container-page grid items-start gap-8 lg:grid-cols-[1fr_1.1fr]">
        <div className="card overflow-hidden p-0">
          <img src="/images/daycare.jpg" alt="Happy dogs at PetHub daycare" className="h-52 w-full object-cover" />
          <div className="p-7">
            <span className="badge-orange">
              <PawPrint size={13} /> Join PetHub
            </span>
            <h2 className="mt-3 font-display text-2xl font-bold">Everything your pet needs, in one account</h2>
            <ul className="mt-5 space-y-3 text-sm text-ink/60">
              {[
                'Book veterinary appointments and track them',
                'Apply to adopt and follow your application',
                'Shop essentials and view order history',
                'Store vaccinations, medicines and health records',
              ].map((item) => (
                <li key={item} className="flex gap-2">
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-orange" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="card p-7 sm:p-9">
          <h1 className="font-display text-3xl font-bold">Create your account</h1>
          <p className="mt-2 text-sm text-ink/55">It only takes a minute.</p>

          <div className="mt-6">
            <GoogleAuthButton text="signup_with" onCredential={handleGoogle} />
          </div>

          <div className="my-5 flex items-center gap-3 text-xs text-ink/40">
            <span className="h-px flex-1 bg-orange/10" />
            or register with email
            <span className="h-px flex-1 bg-orange/10" />
          </div>

          <form onSubmit={submit} className="space-y-4" noValidate>
            <div>
              <label className="label" htmlFor="name">Full name *</label>
              <input id="name" value={form.name} onChange={update('name')} className="input" placeholder="Priya Sharma" />
              {errors.name && <p className="field-error">{errors.name}</p>}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="email">Email *</label>
                <input id="email" type="email" value={form.email} onChange={update('email')} className="input" placeholder="you@example.com" />
                {errors.email && <p className="field-error">{errors.email}</p>}
              </div>
              <div>
                <label className="label" htmlFor="phone">Phone *</label>
                <input id="phone" value={form.phone} onChange={update('phone')} className="input" placeholder="9876543210" />
                {errors.phone && <p className="field-error">{errors.phone}</p>}
              </div>
            </div>

            <div>
              <label className="label" htmlFor="city">City</label>
              <input id="city" value={form.city} onChange={update('city')} className="input" placeholder="Pune" />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="password">Password *</label>
                <input
                  id="password"
                  type="password"
                  value={form.password}
                  onChange={update('password')}
                  className="input"
                  placeholder="Minimum 6 characters"
                />
                {errors.password && <p className="field-error">{errors.password}</p>}
              </div>
              <div>
                <label className="label" htmlFor="confirm">Confirm password *</label>
                <input id="confirm" type="password" value={form.confirm} onChange={update('confirm')} className="input" />
                {errors.confirm && <p className="field-error">{errors.confirm}</p>}
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? 'Creating account...' : 'Register'}
            </button>
          </form>

          <p className="mt-4 text-center text-sm text-ink/55">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-orange">
              Login
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
