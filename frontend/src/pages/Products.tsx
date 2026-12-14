import { useEffect, useState, FormEvent } from 'react';
import { api, ApiError } from '../lib/api';
import { useAuth } from '../context/AuthContext';

interface Product {
  id: number;
  name: string;
  sku: string;
  category: string;
  unitPrice: string | number;
  currentStock: number;
  minStockAlert: number;
  location?: string;
}

const emptyForm = { name: '', sku: '', category: '', unitPrice: '', currentStock: '0', minStockAlert: '0', location: '' };

export default function Products() {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [movementFor, setMovementFor] = useState<Product | null>(null);
  const [movement, setMovement] = useState({ quantity: '', type: 'IN', reason: '' });
  const [error, setError] = useState('');

  const canManage = user?.role === 'ADMIN' || user?.role === 'WAREHOUSE';

  const load = () => {
    setLoading(true);
    const params = new URLSearchParams({ limit: '50', search, ...(lowStockOnly ? { lowStock: 'true' } : {}) });
    api
      .get<{ items: Product[]; total: number }>(`/products?${params}`)
      .then((data) => {
        setProducts(data.items);
        setTotal(data.total);
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Failed to load products'))
      .finally(() => setLoading(false));
  };

  useEffect(load, [search, lowStockOnly]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      name: p.name,
      sku: p.sku,
      category: p.category,
      unitPrice: String(p.unitPrice),
      currentStock: String(p.currentStock),
      minStockAlert: String(p.minStockAlert),
      location: p.location || '',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const payload = {
      ...form,
      unitPrice: Number(form.unitPrice),
      currentStock: Number(form.currentStock),
      minStockAlert: Number(form.minStockAlert),
    };
    try {
      if (editing) {
        await api.put(`/products/${editing.id}`, payload);
      } else {
        await api.post('/products', payload);
      }
      setShowModal(false);
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Save failed');
    }
  };

  const handleMovement = async (e: FormEvent) => {
    e.preventDefault();
    if (!movementFor) return;
    setError('');
    try {
      await api.post(`/products/${movementFor.id}/movements`, {
        ...movement,
        quantity: Number(movement.quantity),
      });
      setMovementFor(null);
      setMovement({ quantity: '', type: 'IN', reason: '' });
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Movement failed');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-semibold text-ink">Products</h1>
        {canManage && (
          <button onClick={openCreate} className="btn-primary">
            + Add Product
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input
          type="text"
          placeholder="Search by name or SKU..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input w-full md:w-80"
        />
        <label className="flex items-center gap-2 text-sm text-ink-soft">
          <input type="checkbox" className="h-4 w-4 accent-[#67784f]" checked={lowStockOnly} onChange={(e) => setLowStockOnly(e.target.checked)} />
          Low stock only
        </label>
      </div>

      {error && <p className="animate-pop-in text-sm font-medium text-terra-dark">{error}</p>}

      <div className="card animate-rise overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="border-b-2 border-ink bg-paper-deep text-left text-xs uppercase tracking-wider text-ink-soft">
            <tr>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {loading ? (
              <tr><td colSpan={6} className="px-4 py-10 text-center font-display text-base text-ink-faint">Loading…</td></tr>
            ) : products.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-10 text-center font-display text-base text-ink-faint">No products found</td></tr>
            ) : (
              products.map((p, idx) => (
                <tr key={p.id} className="animate-fade-in transition-colors duration-150 hover:bg-paper" style={{ animationDelay: `${Math.min(idx, 12) * 40}ms` }}>
                  <td className="px-4 py-3 font-mono text-xs text-ink-soft">{p.sku}</td>
                  <td className="px-4 py-3 font-medium">{p.name}</td>
                  <td className="px-4 py-3">{p.category}</td>
                  <td className="px-4 py-3">₹{Number(p.unitPrice).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3">
                    <span className={p.currentStock <= p.minStockAlert ? 'font-semibold text-terra-dark' : ''}>
                      {p.currentStock}
                    </span>
                    <span className="text-ink-faint"> / min {p.minStockAlert}</span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    {canManage && (
                      <>
                        <button onClick={() => openEdit(p)} className="link-action text-sage-dark hover:text-terra">Edit</button>
                        <button onClick={() => setMovementFor(p)} className="link-action text-terra hover:text-terra-dark">Adjust Stock</button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-ink-soft">{total} total products</p>

      {showModal && (
        <Modal title={editing ? 'Edit Product' : 'Add Product'} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="space-y-3">
            <Field label="Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} required />
            <Field label="SKU" value={form.sku} onChange={(v) => setForm({ ...form, sku: v })} required />
            <Field label="Category" value={form.category} onChange={(v) => setForm({ ...form, category: v })} required />
            <div className="grid grid-cols-2 gap-3">
              <Field label="Unit Price (₹)" value={form.unitPrice} onChange={(v) => setForm({ ...form, unitPrice: v })} type="number" required />
              <Field label="Location" value={form.location} onChange={(v) => setForm({ ...form, location: v })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Current Stock" value={form.currentStock} onChange={(v) => setForm({ ...form, currentStock: v })} type="number" required />
              <Field label="Min Stock Alert" value={form.minStockAlert} onChange={(v) => setForm({ ...form, minStockAlert: v })} type="number" required />
            </div>
            {error && <p className="animate-pop-in text-sm font-medium text-terra-dark">{error}</p>}
            <button type="submit" className="btn-primary w-full py-2.5">
              {editing ? 'Save Changes' : 'Create Product'}
            </button>
          </form>
        </Modal>
      )}

      {movementFor && (
        <Modal title={`Adjust Stock: ${movementFor.name}`} onClose={() => setMovementFor(null)}>
          <form onSubmit={handleMovement} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Type</label>
                <select value={movement.type} onChange={(e) => setMovement({ ...movement, type: e.target.value })} className="input w-full">
                  <option value="IN">Stock In</option>
                  <option value="OUT">Stock Out</option>
                </select>
              </div>
              <Field label="Quantity" value={movement.quantity} onChange={(v) => setMovement({ ...movement, quantity: v })} type="number" required />
            </div>
            <Field label="Reason" value={movement.reason} onChange={(v) => setMovement({ ...movement, reason: v })} required />
            {error && <p className="animate-pop-in text-sm font-medium text-terra-dark">{error}</p>}
            <button type="submit" className="btn-terra w-full py-2.5">
              Save Adjustment
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
  required = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="label">{label}</label>
      <input type={type} required={required} value={value} onChange={(e) => onChange(e.target.value)} className="input w-full" />
    </div>
  );
}

function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center bg-ink/45 p-4 backdrop-blur-[2px]">
      <div className="card max-h-[90vh] w-full max-w-md animate-pop-in overflow-y-auto">
        <div className="flex items-center justify-between border-b-2 border-ink px-6 py-4">
          <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
          <button onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-transparent text-ink-faint transition-all duration-150 hover:rotate-90 hover:border-ink hover:bg-terra-soft hover:text-terra-dark">✕</button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
