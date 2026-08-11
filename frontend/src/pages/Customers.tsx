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
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-800">Customers</h1>
        {canEdit && (
          <button onClick={openCreate} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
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
        className="w-full md:w-96 border rounded-lg px-3 py-2"
      />

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left text-gray-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Mobile</th>
              <th className="px-4 py-3">Business</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-400">Loading…</td>
              </tr>
            ) : customers.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-400">No customers found</td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{c.name}</td>
                  <td className="px-4 py-3">{c.mobile}</td>
                  <td className="px-4 py-3">{c.businessName || '—'}</td>
                  <td className="px-4 py-3">{c.type}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor(c.status)}`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    {canEdit && (
                      <>
                        <button onClick={() => openEdit(c)} className="text-indigo-600 hover:underline">Edit</button>
                        <button onClick={() => setFollowUpFor(c)} className="text-green-600 hover:underline">Follow-up</button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-sm text-gray-500">
        <span>{total} total customers</span>
        <div className="space-x-2">
          <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="px-3 py-1 border rounded disabled:opacity-40">Prev</button>
          <span>Page {page}</span>
          <button disabled={customers.length < 10} onClick={() => setPage((p) => p + 1)} className="px-3 py-1 border rounded disabled:opacity-40">Next</button>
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
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full border rounded-lg px-3 py-2">
                  <option value="RETAIL">Retail</option>
                  <option value="WHOLESALE">Wholesale</option>
                  <option value="DISTRIBUTOR">Distributor</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full border rounded-lg px-3 py-2">
                  <option value="LEAD">Lead</option>
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </div>
            </div>
            <Field label="Address" value={form.address} onChange={(v) => setForm({ ...form, address: v })} required />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="w-full border rounded-lg px-3 py-2" rows={2} />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button type="submit" className="w-full bg-indigo-600 text-white rounded-lg py-2 font-medium hover:bg-indigo-700">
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
              className="w-full border rounded-lg px-3 py-2"
              rows={3}
            />
            <button type="submit" className="w-full bg-green-600 text-white rounded-lg py-2 font-medium hover:bg-green-700">
              Save Follow-up
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function statusColor(status: string) {
  if (status === 'ACTIVE') return 'bg-green-100 text-green-700';
  if (status === 'LEAD') return 'bg-yellow-100 text-yellow-700';
  return 'bg-gray-100 text-gray-600';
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
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border rounded-lg px-3 py-2"
      />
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
