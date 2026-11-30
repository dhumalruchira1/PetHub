import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { KeyRound, Mail } from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setResult(data);
      toast.success('Reset link generated');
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
            <KeyRound size={13} /> Password help
          </span>
          <h1 className="mt-3 font-display text-3xl font-bold">Forgot your password?</h1>
          <p className="mt-2 text-sm text-ink/55">
            Enter the email you registered with and we will create a secure reset link that stays valid
            for 15 minutes.
          </p>

          {error && <p className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <label className="label" htmlFor="email">Email address</label>
              <div className="relative">
                <Mail size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/35" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="input pl-11"
                  placeholder="you@example.com"
                />
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Generating link...' : 'Send reset link'}
            </button>
          </form>

          {result && (
            <div className="mt-5 rounded-2xl bg-orange-soft p-4 text-sm">
              <p className="font-semibold text-orange-deep">{result.message}</p>
              {result.resetUrl ? (
                <>
                  <p className="mt-2 text-xs text-ink/60">
                    PetHub has no email provider configured for this project, so the secure link is shown
                    here directly:
                  </p>
                  <Link
                    to={result.resetUrl.replace(window.location.origin, '')}
                    className="btn-primary btn-sm mt-3 w-full"
                  >
                    Open reset link
                  </Link>
                </>
              ) : (
                <p className="mt-2 text-xs text-ink/60">
                  If this email is not registered, no link is created.
                </p>
              )}
            </div>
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
