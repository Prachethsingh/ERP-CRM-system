import { useEffect, useState, FormEvent } from 'react';
import { api, ApiError } from '../lib/api';
import { useAuth } from '../context/AuthContext';

interface Challan {
  id: number;
  challanNumber: string;
  status: 'DRAFT' | 'CONFIRMED' | 'CANCELLED';
  totalQuantity: number;
  totalAmount: string | number;
  customer: { id: number; name: string; businessName?: string };
  items: { id: number; productName: string; sku: string; quantity: number; unitPrice: string | number }[];
}

interface Customer { id: number; name: string; businessName?: string }
interface Product { id: number; name: string; sku: string; currentStock: number; unitPrice: string | number }

export default function Challans() {
  const { user } = useAuth();
  const [challans, setChallans] = useState<Challan[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [customerId, setCustomerId] = useState('');
  const [lines, setLines] = useState([{ productId: '', quantity: '1' }]);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState<Record<number, string>>({});

  const canCreate = user?.role === 'ADMIN' || user?.role === 'SALES';
  const canConfirm = user?.role === 'ADMIN' || user?.role === 'WAREHOUSE';
  const canCancel = user?.role === 'ADMIN' || user?.role === 'SALES' || user?.role === 'WAREHOUSE';

  const load = () => {
    setLoading(true);
    const params = new URLSearchParams({ limit: '50', ...(statusFilter ? { status: statusFilter } : {}) });
    api
      .get<{ items: Challan[] }>(`/challans?${params}`)
      .then((data) => setChallans(data.items))
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Failed to load challans'))
      .finally(() => setLoading(false));
  };

  useEffect(load, [statusFilter]);

  const openCreate = () => {
    api.get<{ items: Customer[] }>('/customers?limit=100').then((d) => setCustomers(d.items));
    api.get<{ items: Product[] }>('/products?limit=100').then((d) => setProducts(d.items));
    setCustomerId('');
    setLines([{ productId: '', quantity: '1' }]);
    setError('');
    setShowModal(true);
  };

  const addLine = () => setLines([...lines, { productId: '', quantity: '1' }]);
  const removeLine = (i: number) => setLines(lines.filter((_, idx) => idx !== i));
  const updateLine = (i: number, field: 'productId' | 'quantity', value: string) => {
    const next = [...lines];
    next[i] = { ...next[i], [field]: value };
    setLines(next);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/challans', {
        customerId: Number(customerId),
        items: lines
          .filter((l) => l.productId)
          .map((l) => ({ productId: Number(l.productId), quantity: Number(l.quantity) })),
      });
      setShowModal(false);
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to create challan');
    }
  };

  const handleConfirm = async (id: number) => {
    setActionError((prev) => ({ ...prev, [id]: '' }));
    try {
      await api.post(`/challans/${id}/confirm`);
      load();
    } catch (err) {
      setActionError((prev) => ({ ...prev, [id]: err instanceof ApiError ? err.message : 'Confirm failed' }));
    }
  };

  const handleCancel = async (id: number) => {
    setActionError((prev) => ({ ...prev, [id]: '' }));
    try {
      await api.post(`/challans/${id}/cancel`);
      load();
    } catch (err) {
      setActionError((prev) => ({ ...prev, [id]: err instanceof ApiError ? err.message : 'Cancel failed' }));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-800">Sales Challans</h1>
        {canCreate && (
          <button onClick={openCreate} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
            + Create Challan
          </button>
        )}
      </div>

      <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="border rounded-lg px-3 py-2 text-sm">
        <option value="">All statuses</option>
        <option value="DRAFT">Draft</option>
        <option value="CONFIRMED">Confirmed</option>
        <option value="CANCELLED">Cancelled</option>
      </select>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="space-y-3">
        {loading ? (
          <p className="text-gray-400">Loading…</p>
        ) : challans.length === 0 ? (
          <p className="text-gray-400">No challans found</p>
        ) : (
          challans.map((c) => (
            <div key={c.id} className="bg-white rounded-lg shadow p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-gray-800">{c.challanNumber}</p>
                  <p className="text-sm text-gray-500">{c.customer.businessName || c.customer.name}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor(c.status)}`}>{c.status}</span>
                  <span className="text-sm font-medium">₹{Number(c.totalAmount).toLocaleString('en-IN')}</span>
                  {c.status === 'DRAFT' && canConfirm && (
                    <button onClick={() => handleConfirm(c.id)} className="text-sm text-green-600 hover:underline">Confirm</button>
                  )}
                  {c.status !== 'CANCELLED' && canCancel && (
                    <button onClick={() => handleCancel(c.id)} className="text-sm text-red-600 hover:underline">Cancel</button>
                  )}
                </div>
              </div>
              {actionError[c.id] && <p className="text-sm text-red-600 mt-2">{actionError[c.id]}</p>}
              <ul className="mt-3 text-sm text-gray-600 space-y-1">
                {c.items.map((i) => (
                  <li key={i.id}>
                    {i.productName} ({i.sku}) × {i.quantity} @ ₹{Number(i.unitPrice).toLocaleString('en-IN')}
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h3 className="font-semibold text-gray-800">Create Challan</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Customer</label>
                <select required value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="w-full border rounded-lg px-3 py-2">
                  <option value="">Select customer</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>{c.businessName || c.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Items</label>
                {lines.map((line, i) => (
                  <div key={i} className="flex gap-2">
                    <select
                      required
                      value={line.productId}
                      onChange={(e) => updateLine(i, 'productId', e.target.value)}
                      className="flex-1 border rounded-lg px-3 py-2 text-sm"
                    >
                      <option value="">Select product</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} (stock: {p.currentStock})
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={1}
                      required
                      value={line.quantity}
                      onChange={(e) => updateLine(i, 'quantity', e.target.value)}
                      className="w-24 border rounded-lg px-3 py-2 text-sm"
                    />
                    {lines.length > 1 && (
                      <button type="button" onClick={() => removeLine(i)} className="text-red-500 px-2">✕</button>
                    )}
                  </div>
                ))}
                <button type="button" onClick={addLine} className="text-sm text-indigo-600 hover:underline">+ Add item</button>
              </div>

              {error && <p className="text-sm text-red-600">{error}</p>}

              <button type="submit" className="w-full bg-indigo-600 text-white rounded-lg py-2 font-medium hover:bg-indigo-700">
                Create Draft Challan
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function statusColor(status: string) {
  if (status === 'CONFIRMED') return 'bg-green-100 text-green-700';
  if (status === 'DRAFT') return 'bg-yellow-100 text-yellow-700';
  return 'bg-gray-100 text-gray-600';
}
