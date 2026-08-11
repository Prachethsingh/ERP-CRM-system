import { Outlet, NavLink as RouterNavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <aside className="hidden md:flex w-64 bg-white border-r flex-col">
        <div className="h-16 flex items-center px-6 font-bold text-xl border-b">Mini ERP</div>
        <nav className="flex-1 p-4 space-y-1">
          <NavLink to="/" label="Dashboard" icon="📊" />
          <NavLink to="/customers" label="Customers" icon="👥" />
          <NavLink to="/products" label="Products" icon="📦" />
          <NavLink to="/challans" label="Challans" icon="🧾" />
        </nav>
        <div className="p-4 border-t">
          <button
            onClick={handleLogout}
            className="w-full text-left px-3 py-2 text-red-600 hover:bg-red-50 rounded"
          >
            Logout
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b flex items-center justify-between px-6">
          <h2 className="text-lg font-semibold text-gray-700">{user?.role} Portal</h2>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">{user?.name}</span>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function NavLink({ to, label, icon }: { to: string; label: string; icon: string }) {
  return (
    <RouterNavLink
      to={to}
      end={to === '/'}
      className={({ isActive }) =>
        `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium ${
          isActive ? 'bg-indigo-50 text-indigo-600' : 'text-gray-600 hover:bg-gray-100'
        }`
      }
    >
      <span>{icon}</span>
      {label}
    </RouterNavLink>
  );
}
