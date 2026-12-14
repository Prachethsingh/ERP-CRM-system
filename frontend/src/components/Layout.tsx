import { Outlet, NavLink as RouterNavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { DEMO_MODE } from '../lib/demo';
import {
  DashboardIcon,
  CustomersIcon,
  ProductsIcon,
  ChallansIcon,
  LogoutIcon,
} from './icons';

const NAV = [
  { to: '/', label: 'Dashboard', Icon: DashboardIcon },
  { to: '/customers', label: 'Customers', Icon: CustomersIcon },
  { to: '/products', label: 'Products', Icon: ProductsIcon },
  { to: '/challans', label: 'Challans', Icon: ChallansIcon },
];

export function BrandMark({ className = 'h-10 w-10' }: { className?: string }) {
  return (
    <div className={`relative shrink-0 ${className}`} aria-hidden="true">
      <div className="absolute bottom-0 left-0 h-[72%] w-[72%] rounded-[6px] border-2 border-ink bg-terra" />
      <div className="absolute right-0 top-0 h-[72%] w-[72%] rounded-[6px] border-2 border-ink bg-sage" />
      <div className="absolute left-[36%] top-[36%] h-[28%] w-[28%] rounded-full border-2 border-ink bg-mustard" />
    </div>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = (user?.name || '?')
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r-2 border-ink bg-paper-deep/70 md:flex">
        <div className="flex items-center gap-3 border-b-2 border-ink px-5 py-4">
          <BrandMark />
          <div className="leading-tight">
            <p className="font-display text-xl font-semibold">Mini ERP</p>
            <p className="text-xs font-medium uppercase tracking-wider text-ink-soft">
              CRM ledger
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1.5 p-4">
          {NAV.map(({ to, label, Icon }, i) => (
            <NavLink key={to} to={to} label={label} Icon={Icon} index={i} />
          ))}
        </nav>

        {/* Decorative drifting shapes */}
        <div className="pointer-events-none relative h-24 overflow-hidden" aria-hidden="true">
          <div className="absolute left-8 top-2 h-10 w-10 animate-floaty rounded-full border-2 border-sage/50" />
          <div
            className="absolute left-24 top-8 h-6 w-6 animate-floaty rounded-md border-2 border-terra/50"
            style={{ animationDelay: '-3s' }}
          />
          <div
            className="absolute left-40 top-1 h-4 w-4 animate-bob rounded-full bg-mustard/70"
            style={{ animationDelay: '-1.2s' }}
          />
        </div>

        <div className="border-t-2 border-ink p-4">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-terra-soft font-display text-sm font-semibold">
              {initials}
            </div>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-semibold">{user?.name}</p>
              <p className="text-xs font-medium uppercase tracking-wide text-ink-soft">
                {user?.role}
              </p>
            </div>
          </div>
          <button onClick={handleLogout} className="btn-ghost w-full text-terra-dark">
            <LogoutIcon className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex items-center justify-between gap-4 border-b-2 border-ink bg-card/80 px-4 py-3 backdrop-blur-sm sm:px-6">
          <div className="flex items-center gap-3 md:hidden">
            <BrandMark className="h-8 w-8" />
            <span className="font-display text-lg font-semibold">Mini ERP</span>
          </div>
          <h2 className="hidden font-display text-lg font-semibold md:block">
            {user?.role} Portal
          </h2>
          <div className="flex items-center gap-3">
            {DEMO_MODE && (
              <span className="rounded-full border-2 border-ink bg-mustard-soft px-3 py-0.5 text-xs font-semibold uppercase tracking-wide text-mustard-dark">
                Demo data
              </span>
            )}
            <span className="hidden rounded-full border-2 border-ink bg-sage-soft px-3 py-0.5 text-xs font-semibold uppercase tracking-wide text-sage-dark sm:inline-block">
              {user?.role}
            </span>
            <span className="text-sm font-medium text-ink-soft">{user?.name}</span>
            <button
              onClick={handleLogout}
              className="btn-ghost px-3 py-1 text-sm text-terra-dark md:hidden"
            >
              Logout
            </button>
          </div>
        </header>

        {/* Mobile nav */}
        <nav className="flex gap-2 overflow-x-auto border-b-2 border-ink bg-paper-deep/70 px-4 py-2.5 md:hidden">
          {NAV.map(({ to, label, Icon }, i) => (
            <NavLink key={to} to={to} label={label} Icon={Icon} index={i} compact />
          ))}
        </nav>

        <main className="relative flex-1 overflow-y-auto p-4 sm:p-6">
          {/* Ambient flat shapes drifting behind the page */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <div className="absolute -right-16 top-10 h-56 w-56 animate-spin-slow rounded-full border-2 border-dashed border-sage/25" />
            <div
              className="absolute -left-10 bottom-16 h-32 w-32 animate-floaty rounded-3xl border-2 border-terra/20"
              style={{ animationDelay: '-4s' }}
            />
            <div
              className="absolute right-1/3 top-2/3 h-5 w-5 animate-bob rounded-full bg-mustard/40"
              style={{ animationDelay: '-2s' }}
            />
          </div>
          <div key={location.pathname} className="relative mx-auto w-full max-w-7xl animate-rise">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

function NavLink({
  to,
  label,
  Icon,
  index,
  compact = false,
}: {
  to: string;
  label: string;
  Icon: (props: { className?: string }) => JSX.Element;
  index: number;
  compact?: boolean;
}) {
  return (
    <RouterNavLink
      to={to}
      end={to === '/'}
      style={{ animationDelay: `${index * 70}ms` }}
      className={({ isActive }) =>
        `flex animate-rise items-center gap-3 rounded-xl border-2 text-sm font-medium transition-all duration-200 ${
          compact ? 'shrink-0 px-3 py-1.5' : 'px-3 py-2.5'
        } ${
          isActive
            ? 'translate-x-1 border-ink bg-sage text-white shadow-hard-sm'
            : 'border-transparent text-ink-soft hover:translate-x-1 hover:border-ink hover:bg-card hover:text-ink'
        }`
      }
    >
      <Icon className="h-5 w-5 shrink-0" />
      {label}
    </RouterNavLink>
  );
}
