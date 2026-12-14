import { useState, FormEvent, lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../lib/api';
import { DEMO_MODE } from '../lib/demo';
const OrbitScene = lazy(() => import('../components/OrbitScene'));
import { BrandMark } from '../components/Layout';

const LEGEND = [
  { label: 'Customers', dot: 'bg-sage' },
  { label: 'Products', dot: 'bg-mustard' },
  { label: 'Challans', dot: 'bg-terra' },
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState(DEMO_MODE ? 'admin@test.com' : '');
  const [password, setPassword] = useState(DEMO_MODE ? 'Password123!' : '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Living 3D backdrop: the business orbiting its warehouse */}
      <Suspense fallback={null}>
        <OrbitScene className="absolute inset-0" shift={2.7} />
      </Suspense>

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl items-center justify-center gap-12 px-5 py-10 lg:justify-between">
        {/* Headline (desktop) */}
        <section className="hidden max-w-lg lg:block">
          <div className="flex animate-rise items-center gap-3">
            <BrandMark className="h-12 w-12" />
            <div className="leading-tight">
              <p className="font-display text-2xl font-semibold">Mini ERP + CRM</p>
              <p className="text-xs font-medium uppercase tracking-wider text-ink-soft">
                Wholesale &amp; distribution
              </p>
            </div>
          </div>

          <h1
            className="mt-10 animate-rise font-display text-5xl font-semibold leading-[1.08]"
            style={{ animationDelay: '120ms' }}
          >
            Stock, customers and challans — one tidy ledger.
          </h1>
          <p
            className="mt-5 max-w-md animate-rise text-base leading-relaxed text-ink-soft"
            style={{ animationDelay: '220ms' }}
          >
            Everything your shop moves in a day, circling one warehouse: who bought,
            what is left on the shelf, and which challans still need to go out.
          </p>

          <div className="mt-8 flex animate-rise flex-wrap gap-2.5" style={{ animationDelay: '320ms' }}>
            {LEGEND.map(({ label, dot }) => (
              <span
                key={label}
                className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-card/90 px-3.5 py-1.5 text-sm font-medium shadow-hard-sm"
              >
                <span className={`h-2.5 w-2.5 animate-bob rounded-full border border-ink ${dot}`} />
                {label}
              </span>
            ))}
          </div>
        </section>

        {/* Sign-in card */}
        <div className="card w-full max-w-sm animate-rise p-8" style={{ animationDelay: '150ms' }}>
          <div className="mb-6 flex flex-col items-center text-center">
            <BrandMark className="mb-4 h-12 w-12 lg:hidden" />
            <h1 className="font-display text-3xl font-semibold">Welcome back</h1>
            <p className="mt-1 text-sm text-ink-soft">Sign in to your account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input w-full"
                placeholder="admin@test.com"
              />
            </div>
            <div>
              <label className="label" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input w-full"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <p className="animate-pop-in rounded-xl border-2 border-terra bg-terra-soft px-3 py-2 text-sm font-medium text-terra-dark">
                {error}
              </p>
            )}

            <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5 text-base">
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          {DEMO_MODE ? (
            <div className="mt-6 rounded-xl border-2 border-mustard bg-mustard-soft px-3.5 py-3 text-center text-sm font-medium text-mustard-dark">
              Live demo — sample data, click Sign in.
              <span className="mt-0.5 block text-xs font-normal">
                Everything runs in your browser; changes reset on reload.
              </span>
            </div>
          ) : (
            <div className="mt-6 space-y-1.5 rounded-xl border border-line bg-paper px-3.5 py-3 text-xs leading-relaxed text-ink-soft">
              <p className="font-semibold text-ink">Seeded test accounts</p>
              <p>
                Password: <span className="font-mono">Password123!</span>
              </p>
              <p className="font-mono text-[11px]">
                admin@test.com · sales@test.com · warehouse@test.com · accounts@test.com
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
