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
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-800">Products</h1>
        {canManage && (
          <button onClick={openCreate} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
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
          className="w-full md:w-80 border rounded-lg px-3 py-2"
        />
        <label className="flex items-center gap-2 text-sm text-gray-600">
          <input type="checkbox" checked={lowStockOnly} onChange={(e) => setLowStockOnly(e.target.checked)} />
          Low stock only
        </label>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left text-gray-500">
            <tr>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading ? (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-gray-400">Loading…</td></tr>
            ) : products.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-gray-400">No products found</td></tr>
            ) : (
              products.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs">{p.sku}</td>
                  <td className="px-4 py-3 font-medium">{p.name}</td>
                  <td className="px-4 py-3">{p.category}</td>
                  <td className="px-4 py-3">₹{Number(p.unitPrice).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3">
                    <span className={p.currentStock <= p.minStockAlert ? 'text-red-600 font-semibold' : ''}>
                      {p.currentStock}
                    </span>
                    <span className="text-gray-400"> / min {p.minStockAlert}</span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    {canManage && (
                      <>
                        <button onClick={() => openEdit(p)} className="text-indigo-600 hover:underline">Edit</button>
                        <button onClick={() => setMovementFor(p)} className="text-green-600 hover:underline">Adjust Stock</button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-gray-500">{total} total products</p>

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
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button type="submit" className="w-full bg-indigo-600 text-white rounded-lg py-2 font-medium hover:bg-indigo-700">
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
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <select value={movement.type} onChange={(e) => setMovement({ ...movement, type: e.target.value })} className="w-full border rounded-lg px-3 py-2">
                  <option value="IN">Stock In</option>
                  <option value="OUT">Stock Out</option>
                </select>
              </div>
              <Field label="Quantity" value={movement.quantity} onChange={(v) => setMovement({ ...movement, quantity: v })} type="number" required />
            </div>
            <Field label="Reason" value={movement.reason} onChange={(v) => setMovement({ ...movement, reason: v })} required />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button type="submit" className="w-full bg-green-600 text-white rounded-lg py-2 font-medium hover:bg-green-700">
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
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input type={type} required={required} value={value} onChange={(e) => onChange(e.target.value)} className="w-full border rounded-lg px-3 py-2" />
    </div>
  );
}

function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h3 className="font-semibold text-gray-800">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
