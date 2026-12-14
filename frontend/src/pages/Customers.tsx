import { useEffect, useState, FormEvent } from 'react';
import { api, ApiError } from '../lib/api';
import { useAuth } from '../context/AuthContext';

interface Customer {
  id: number;
  name: string;
  mobile: string;
  email?: string;
  businessName?: string;
  type: string;
  address: string;
  status: string;
  notes?: string;
}

const emptyForm = {
  name: '',
  mobile: '',
  email: '',
  businessName: '',
  type: 'RETAIL',
  address: '',
  status: 'LEAD',
  notes: '',
};

export default function Customers() {
  const { user } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [followUpFor, setFollowUpFor] = useState<Customer | null>(null);
  const [followUpNote, setFollowUpNote] = useState('');
  const [error, setError] = useState('');

  const canEdit = user?.role === 'ADMIN' || user?.role === 'SALES';

  const load = () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: '10', search });
    api
      .get<{ items: Customer[]; total: number }>(`/customers?${params}`)
      .then((data) => {
        setCustomers(data.items);
        setTotal(data.total);
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Failed to load customers'))
      .finally(() => setLoading(false));
  };

  useEffect(load, [page, search]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (c: Customer) => {
    setEditing(c);
    setForm({ ...emptyForm, ...c, email: c.email || '', businessName: c.businessName || '', notes: c.notes || '' });
    setShowModal(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (editing) {
        await api.put(`/customers/${editing.id}`, form);
      } else {
        await api.post('/customers', form);
      }
      setShowModal(false);
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Save failed');
    }
  };

  const handleFollowUp = async (e: FormEvent) => {
    e.preventDefault();
    if (!followUpFor) return;
    try {
      await api.post(`/customers/${followUpFor.id}/followup`, { note: followUpNote });
      setFollowUpFor(null);
      setFollowUpNote('');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Follow-up failed');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-semibold text-ink">Customers</h1>
        {canEdit && (
          <button onClick={openCreate} className="btn-primary">
            + Add Customer
          </button>
        )}
      </div>

      <input
        type="text"
        placeholder="Search by name, mobile, business..."
        value={search}
        onChange={(e) => {
          setPage(1);
          setSearch(e.target.value);
        }}
        className="input w-full md:w-96"
      />

      {error && <p className="animate-pop-in text-sm font-medium text-terra-dark">{error}</p>}

      <div className="card animate-rise overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="border-b-2 border-ink bg-paper-deep text-left text-xs uppercase tracking-wider text-ink-soft">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Mobile</th>
              <th className="px-4 py-3">Business</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center font-display text-base text-ink-faint">Loading…</td>
              </tr>
            ) : customers.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center font-display text-base text-ink-faint">No customers found</td>
              </tr>
            ) : (
              customers.map((c, idx) => (
                <tr key={c.id} className="animate-fade-in transition-colors duration-150 hover:bg-paper" style={{ animationDelay: `${Math.min(idx, 12) * 40}ms` }}>
                  <td className="px-4 py-3 font-medium">{c.name}</td>
                  <td className="px-4 py-3">{c.mobile}</td>
                  <td className="px-4 py-3">{c.businessName || '—'}</td>
                  <td className="px-4 py-3">{c.type}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-block rounded-full border-2 px-2.5 py-0.5 text-xs font-semibold ${statusColor(c.status)}`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    {canEdit && (
                      <>
                        <button onClick={() => openEdit(c)} className="link-action text-sage-dark hover:text-terra">Edit</button>
                        <button onClick={() => setFollowUpFor(c)} className="link-action text-terra hover:text-terra-dark">Follow-up</button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-sm text-ink-soft">
        <span>{total} total customers</span>
        <div className="space-x-2">
          <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="btn-ghost px-3 py-1 text-sm">Prev</button>
          <span>Page {page}</span>
          <button disabled={customers.length < 10} onClick={() => setPage((p) => p + 1)} className="btn-ghost px-3 py-1 text-sm">Next</button>
        </div>
      </div>

      {showModal && (
        <Modal title={editing ? 'Edit Customer' : 'Add Customer'} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="space-y-3">
            <Field label="Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} required />
            <Field label="Mobile" value={form.mobile} onChange={(v) => setForm({ ...form, mobile: v })} required />
            <Field label="Email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} type="email" />
            <Field label="Business Name" value={form.businessName} onChange={(v) => setForm({ ...form, businessName: v })} />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Type</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="input w-full">
                  <option value="RETAIL">Retail</option>
                  <option value="WHOLESALE">Wholesale</option>
                  <option value="DISTRIBUTOR">Distributor</option>
                </select>
              </div>
              <div>
                <label className="label">Status</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="input w-full">
                  <option value="LEAD">Lead</option>
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </div>
            </div>
            <Field label="Address" value={form.address} onChange={(v) => setForm({ ...form, address: v })} required />
            <div>
              <label className="label">Notes</label>
              <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="input w-full" rows={2} />
            </div>
            {error && <p className="animate-pop-in text-sm font-medium text-terra-dark">{error}</p>}
            <button type="submit" className="btn-primary w-full py-2.5">
              {editing ? 'Save Changes' : 'Create Customer'}
            </button>
          </form>
        </Modal>
      )}

      {followUpFor && (
        <Modal title={`Follow-up: ${followUpFor.name}`} onClose={() => setFollowUpFor(null)}>
          <form onSubmit={handleFollowUp} className="space-y-3">
            <textarea
              required
              value={followUpNote}
              onChange={(e) => setFollowUpNote(e.target.value)}
              placeholder="What happened / next steps..."
              className="input w-full"
              rows={3}
            />
            <button type="submit" className="btn-terra w-full py-2.5">
              Save Follow-up
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function statusColor(status: string) {
  if (status === 'ACTIVE') return 'border-sage bg-sage-soft text-sage-dark';
  if (status === 'LEAD') return 'border-mustard bg-mustard-soft text-mustard-dark';
  return 'border-line bg-paper-deep text-ink-soft';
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
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="input w-full"
      />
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
