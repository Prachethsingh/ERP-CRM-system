import { useEffect, useState, lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
const OrbitScene = lazy(() => import('../components/OrbitScene'));
import AnimatedNumber from '../components/AnimatedNumber';
import {
  CustomersIcon,
  ProductsIcon,
  ChallansIcon,
  LeadIcon,
  AlertIcon,
  ClockIcon,
  CheckIcon,
} from '../components/icons';

interface DashboardStats {
  totalCustomers?: number;
  activeLeads?: number;
  totalProducts?: number;
  lowStockProducts?: number;
  pendingChallans?: number;
  confirmedChallansToday?: number;
  totalRevenueToday?: number;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<DashboardStats>('/dashboard/stats')
      .then(setStats)
      .catch((err) => console.error('Failed to fetch dashboard stats', err))
      .finally(() => setLoading(false));
  }, [user?.role]);

  if (loading) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-4">
        <div className="relative h-12 w-12" aria-hidden="true">
          <div className="absolute inset-0 animate-spin-slow rounded-full border-2 border-dashed border-sage" />
          <div className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 animate-bob rounded-full border-2 border-ink bg-mustard" />
        </div>
        <p className="font-display text-lg text-ink-soft">Counting the stock…</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Hero band with the living orbit scene */}
      <section className="card relative h-52 overflow-hidden sm:h-56">
        <Suspense fallback={null}>
          <OrbitScene className="absolute inset-0" shift={3.1} />
        </Suspense>
        <div className="relative z-10 flex h-full max-w-md flex-col justify-center p-6 sm:p-8">
          <span className="mb-3 inline-flex w-fit items-center gap-2 rounded-full border-2 border-ink bg-sage-soft px-3 py-0.5 text-xs font-semibold uppercase tracking-wide text-sage-dark">
            <span className="h-2 w-2 animate-bob rounded-full bg-sage" />
            {user?.role}
          </span>
          <h1 className="font-display text-3xl font-semibold leading-tight sm:text-4xl">
            Welcome, {user?.name}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft sm:text-base">
            Here is how the shop floor looks today — customers, stock and challans,
            all in orbit.
          </p>
        </div>
      </section>

      {user?.role === 'ADMIN' && <AdminDashboard stats={stats} />}
      {user?.role === 'SALES' && <SalesDashboard stats={stats} />}
      {user?.role === 'WAREHOUSE' && <WarehouseDashboard stats={stats} />}
      {user?.role === 'ACCOUNTS' && <AccountsDashboard stats={stats} />}
    </div>
  );
}

type Tone = 'sage' | 'terra' | 'mustard';

const TONE_CHIP: Record<Tone, string> = {
  sage: 'bg-sage-soft text-sage-dark',
  terra: 'bg-terra-soft text-terra-dark',
  mustard: 'bg-mustard-soft text-mustard-dark',
};

const TONE_STRIP: Record<Tone, string> = {
  sage: 'bg-sage',
  terra: 'bg-terra',
  mustard: 'bg-mustard',
};

function AdminDashboard({ stats }: { stats: DashboardStats }) {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
      <StatCard index={0} title="Total Customers" value={stats.totalCustomers ?? 0} link="/customers" tone="sage" Icon={CustomersIcon} />
      <StatCard index={1} title="Active Leads" value={stats.activeLeads ?? 0} link="/customers" tone="mustard" Icon={LeadIcon} />
      <StatCard index={2} title="Total Products" value={stats.totalProducts ?? 0} link="/products" tone="mustard" Icon={ProductsIcon} />
      <StatCard index={3} title="Low Stock Alerts" value={stats.lowStockProducts ?? 0} link="/products" tone="terra" Icon={AlertIcon} />
      <StatCard index={4} title="Pending Challans" value={stats.pendingChallans ?? 0} link="/challans" tone="mustard" Icon={ClockIcon} />
      <StatCard index={5} title="Confirmed Today" value={stats.confirmedChallansToday ?? 0} link="/challans" tone="sage" Icon={CheckIcon} />
      <StatCard index={6} title="Revenue Today" value={stats.totalRevenueToday ?? 0} link="/challans" tone="terra" Icon={ChallansIcon} isCurrency />
    </div>
  );
}

function SalesDashboard({ stats }: { stats: DashboardStats }) {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
      <StatCard index={0} title="Customers" value={stats.totalCustomers ?? 0} link="/customers" tone="sage" Icon={CustomersIcon} />
      <StatCard index={1} title="Active Leads" value={stats.activeLeads ?? 0} link="/customers" tone="mustard" Icon={LeadIcon} />
      <StatCard index={2} title="Challans Today" value={stats.confirmedChallansToday ?? 0} link="/challans" tone="terra" Icon={ChallansIcon} />
      <div className="card animate-rise p-6 md:col-span-3" style={{ animationDelay: '240ms' }}>
        <h2 className="mb-4 font-display text-xl font-semibold">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <Link to="/customers" className="btn-primary">
            + Add Customer
          </Link>
          <Link to="/challans" className="btn-terra">
            + Create Challan
          </Link>
          <Link to="/products" className="btn-ghost">
            View Products
          </Link>
        </div>
      </div>
    </div>
  );
}

function WarehouseDashboard({ stats }: { stats: DashboardStats }) {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
      <StatCard index={0} title="Total Products" value={stats.totalProducts ?? 0} link="/products" tone="mustard" Icon={ProductsIcon} />
      <StatCard index={1} title="Low Stock Items" value={stats.lowStockProducts ?? 0} link="/products" tone="terra" Icon={AlertIcon} />
      <StatCard index={2} title="Challans to Process" value={stats.pendingChallans ?? 0} link="/challans" tone="sage" Icon={ClockIcon} />
      <div className="card animate-rise p-6 md:col-span-3" style={{ animationDelay: '240ms' }}>
        <h2 className="mb-3 font-display text-xl font-semibold">Inventory Alerts</h2>
        <p className="text-ink-soft">
          You have <strong className="text-terra-dark">{stats.lowStockProducts ?? 0}</strong>{' '}
          products below minimum stock level.
        </p>
        <Link to="/products" className="btn-terra mt-4">
          View Low Stock Products
        </Link>
      </div>
    </div>
  );
}

function AccountsDashboard({ stats }: { stats: DashboardStats }) {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
      <StatCard index={0} title="Revenue Today" value={stats.totalRevenueToday ?? 0} link="/challans" tone="terra" Icon={ChallansIcon} isCurrency />
      <StatCard index={1} title="Confirmed Challans" value={stats.confirmedChallansToday ?? 0} link="/challans" tone="sage" Icon={CheckIcon} />
      <StatCard index={2} title="Total Customers" value={stats.totalCustomers ?? 0} link="/customers" tone="mustard" Icon={CustomersIcon} />
    </div>
  );
}

function StatCard({
  title,
  value,
  link,
  tone,
  Icon,
  index,
  isCurrency = false,
}: {
  title: string;
  value: number;
  link: string;
  tone: Tone;
  Icon: (props: { className?: string }) => JSX.Element;
  index: number;
  isCurrency?: boolean;
}) {
  return (
    <Link
      to={link}
      className="group block animate-rise"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div className="card card-hover relative overflow-hidden p-5 pb-4">
        <div className={`absolute inset-x-0 top-0 h-1.5 ${TONE_STRIP[tone]}`} aria-hidden="true" />
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-soft">{title}</p>
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-ink transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 ${TONE_CHIP[tone]}`}
          >
            <Icon className="h-5 w-5" />
          </div>
        </div>
        <p className="mt-2 font-display text-4xl font-semibold leading-none">
          <AnimatedNumber value={value} currency={isCurrency} delay={index * 80} />
        </p>
        <p className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-sage-dark opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100">
          View
          <span aria-hidden="true">→</span>
        </p>
      </div>
    </Link>
  );
}
