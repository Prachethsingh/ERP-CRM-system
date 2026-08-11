import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';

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
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">
        Welcome, {user?.name} ({user?.role})
      </h1>

      {user?.role === 'ADMIN' && <AdminDashboard stats={stats} />}
      {user?.role === 'SALES' && <SalesDashboard stats={stats} />}
      {user?.role === 'WAREHOUSE' && <WarehouseDashboard stats={stats} />}
      {user?.role === 'ACCOUNTS' && <AccountsDashboard stats={stats} />}
    </div>
  );
}

function AdminDashboard({ stats }: { stats: DashboardStats }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <StatCard title="Total Customers" value={stats.totalCustomers ?? 0} link="/customers" color="bg-blue-500" />
      <StatCard title="Active Leads" value={stats.activeLeads ?? 0} link="/customers" color="bg-green-500" />
      <StatCard title="Total Products" value={stats.totalProducts ?? 0} link="/products" color="bg-purple-500" />
      <StatCard title="Low Stock Alerts" value={stats.lowStockProducts ?? 0} link="/products" color="bg-red-500" />
      <StatCard title="Pending Challans" value={stats.pendingChallans ?? 0} link="/challans" color="bg-yellow-500" />
      <StatCard title="Confirmed Today" value={stats.confirmedChallansToday ?? 0} link="/challans" color="bg-indigo-500" />
      <StatCard title="Revenue Today (₹)" value={stats.totalRevenueToday ?? 0} link="/challans" color="bg-emerald-500" isCurrency />
    </div>
  );
}

function SalesDashboard({ stats }: { stats: DashboardStats }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <StatCard title="Customers" value={stats.totalCustomers ?? 0} link="/customers" color="bg-blue-500" />
      <StatCard title="Active Leads" value={stats.activeLeads ?? 0} link="/customers" color="bg-green-500" />
      <StatCard title="Challans Today" value={stats.confirmedChallansToday ?? 0} link="/challans" color="bg-indigo-500" />
      <div className="md:col-span-3 bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-4">
          <Link to="/customers" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
            + Add Customer
          </Link>
          <Link to="/challans" className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">
            + Create Challan
          </Link>
          <Link to="/products" className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700">
            View Products
          </Link>
        </div>
      </div>
    </div>
  );
}

function WarehouseDashboard({ stats }: { stats: DashboardStats }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <StatCard title="Total Products" value={stats.totalProducts ?? 0} link="/products" color="bg-purple-500" />
      <StatCard title="Low Stock Items" value={stats.lowStockProducts ?? 0} link="/products" color="bg-red-500" />
      <StatCard title="Challans to Process" value={stats.pendingChallans ?? 0} link="/challans" color="bg-yellow-500" />
      <div className="md:col-span-3 bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">Inventory Alerts</h2>
        <p className="text-gray-600">
          You have <strong>{stats.lowStockProducts ?? 0}</strong> products below minimum stock level.
        </p>
        <Link to="/products" className="mt-4 inline-block px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700">
          View Low Stock Products
        </Link>
      </div>
    </div>
  );
}

function AccountsDashboard({ stats }: { stats: DashboardStats }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <StatCard title="Revenue Today (₹)" value={stats.totalRevenueToday ?? 0} link="/challans" color="bg-emerald-500" isCurrency />
      <StatCard title="Confirmed Challans" value={stats.confirmedChallansToday ?? 0} link="/challans" color="bg-indigo-500" />
      <StatCard title="Total Customers" value={stats.totalCustomers ?? 0} link="/customers" color="bg-blue-500" />
    </div>
  );
}

function StatCard({
  title,
  value,
  link,
  color,
  isCurrency = false,
}: {
  title: string;
  value: number;
  link: string;
  color: string;
  isCurrency?: boolean;
}) {
  return (
    <Link to={link} className="block">
      <div className="bg-white rounded-lg shadow p-6 hover:shadow-md transition">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">{title}</p>
            <p className="text-2xl font-bold text-gray-800 mt-1">
              {isCurrency ? `₹${value.toLocaleString('en-IN')}` : value}
            </p>
          </div>
          <div className={`h-12 w-12 rounded-full ${color} flex items-center justify-center text-white`}>📊</div>
        </div>
      </div>
    </Link>
  );
}
