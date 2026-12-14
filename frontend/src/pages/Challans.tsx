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
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-semibold text-ink">Sales Challans</h1>
        {canCreate && (
          <button onClick={openCreate} className="btn-primary">
            + Create Challan
          </button>
        )}
      </div>

      <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input text-sm">
        <option value="">All statuses</option>
        <option value="DRAFT">Draft</option>
        <option value="CONFIRMED">Confirmed</option>
        <option value="CANCELLED">Cancelled</option>
      </select>

      {error && <p className="animate-pop-in text-sm font-medium text-terra-dark">{error}</p>}

      <div className="space-y-3">
        {loading ? (
          <p className="animate-pulse font-display text-base text-ink-faint">Loading…</p>
        ) : challans.length === 0 ? (
          <div className="card animate-rise p-10 text-center font-display text-base text-ink-faint">No challans found</div>
        ) : (
          challans.map((c, idx) => (
            <div key={c.id} className="card card-hover animate-rise p-5" style={{ animationDelay: `${Math.min(idx, 10) * 70}ms` }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-display text-lg font-semibold text-ink">{c.challanNumber}</p>
                  <p className="text-sm text-ink-soft">{c.customer.businessName || c.customer.name}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`inline-block rounded-full border-2 px-2.5 py-0.5 text-xs font-semibold ${statusColor(c.status)}`}>{c.status}</span>
                  <span className="text-sm font-medium">₹{Number(c.totalAmount).toLocaleString('en-IN')}</span>
                  {c.status === 'DRAFT' && canConfirm && (
                    <button onClick={() => handleConfirm(c.id)} className="text-sm link-action text-terra hover:text-terra-dark">Confirm</button>
                  )}
                  {c.status !== 'CANCELLED' && canCancel && (
                    <button onClick={() => handleCancel(c.id)} className="animate-pop-in text-sm font-medium text-terra-dark hover:underline">Cancel</button>
                  )}
                </div>
              </div>
              {actionError[c.id] && <p className="mt-2 animate-pop-in text-sm font-medium text-terra-dark">{actionError[c.id]}</p>}
              <ul className="mt-3 space-y-1 border-t border-dashed border-line pt-3 text-sm text-ink-soft">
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
        <div className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center bg-ink/45 p-4 backdrop-blur-[2px]">
          <div className="card max-h-[90vh] w-full max-w-lg animate-pop-in overflow-y-auto">
            <div className="flex items-center justify-between border-b-2 border-ink px-6 py-4">
              <h3 className="font-display text-lg font-semibold text-ink">Create Challan</h3>
              <button onClick={() => setShowModal(false)} className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-transparent text-ink-faint transition-all duration-150 hover:rotate-90 hover:border-ink hover:bg-terra-soft hover:text-terra-dark">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="label">Customer</label>
                <select required value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="input w-full">
                  <option value="">Select customer</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>{c.businessName || c.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="label">Items</label>
                {lines.map((line, i) => (
                  <div key={i} className="flex gap-2">
                    <select
                      required
                      value={line.productId}
                      onChange={(e) => updateLine(i, 'productId', e.target.value)}
                      className="input flex-1 text-sm"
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
                      className="input w-24 text-sm"
                    />
                    {lines.length > 1 && (
                      <button type="button" onClick={() => removeLine(i)} className="px-2 text-terra transition-transform duration-150 hover:scale-125">✕</button>
                    )}
                  </div>
                ))}
                <button type="button" onClick={addLine} className="text-sm link-action text-sage-dark hover:text-terra">+ Add item</button>
              </div>

              {error && <p className="animate-pop-in text-sm font-medium text-terra-dark">{error}</p>}

              <button type="submit" className="btn-primary w-full py-2.5">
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
  if (status === 'CONFIRMED') return 'border-sage bg-sage-soft text-sage-dark';
  if (status === 'DRAFT') return 'border-mustard bg-mustard-soft text-mustard-dark';
  return 'border-line bg-paper-deep text-ink-soft';
}
