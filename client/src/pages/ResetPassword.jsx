import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ShieldCheck } from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (password.length < 6) return setError('Password must be at least 6 characters.');
    if (password !== confirm) return setError('Passwords do not match.');
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token, password });
      toast.success('Password reset successful. Please log in.');
      navigate('/login', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-cream pb-20 pt-32">
      <div className="container-page">
        <div className="card mx-auto max-w-lg p-7 sm:p-9">
          <span className="badge-orange">
            <ShieldCheck size={13} /> Secure reset
          </span>
          <h1 className="mt-3 font-display text-3xl font-bold">Set a new password</h1>

          {!token ? (
            <div className="mt-5 rounded-2xl bg-red-50 p-4 text-sm text-red-600">
              This page needs a valid reset token. Please request a new link from the{' '}
              <Link to="/forgot-password" className="font-semibold underline">
                forgot password
              </Link>{' '}
              page.
            </div>
          ) : (
            <form onSubmit={submit} className="mt-6 space-y-4">
              {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
              <div>
                <label className="label" htmlFor="password">New password</label>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="input"
                  placeholder="Minimum 6 characters"
                />
              </div>
              <div>
                <label className="label" htmlFor="confirm">Confirm new password</label>
                <input
                  id="confirm"
                  type="password"
                  required
                  value={confirm}
                  onChange={(event) => setConfirm(event.target.value)}
                  className="input"
                />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Updating...' : 'Reset password'}
              </button>
            </form>
          )}

          <p className="mt-5 text-center text-sm text-ink/55">
            <Link to="/login" className="font-semibold text-orange">
              Back to login
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
