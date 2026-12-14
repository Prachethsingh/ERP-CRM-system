// Demo mode: a self-contained, in-memory stand-in for the backend so the
// frontend can be deployed standalone (e.g. Vercel) as a clickable live demo.
// Enabled only when VITE_DEMO_MODE=true at build time; otherwise api.ts talks
// to the real backend exactly as before. Data resets on page reload.

export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true';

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

interface Product {
  id: number;
  name: string;
  sku: string;
  category: string;
  unitPrice: number;
  currentStock: number;
  minStockAlert: number;
  location?: string;
}

interface ChallanItem {
  id: number;
  productId: number;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
}

interface Challan {
  id: number;
  challanNumber: string;
  status: 'DRAFT' | 'CONFIRMED' | 'CANCELLED';
  totalQuantity: number;
  totalAmount: number;
  customer: { id: number; name: string; businessName?: string };
  items: ChallanItem[];
}

const customers: Customer[] = [
  { id: 1, name: 'Rajesh Sharma', mobile: '98110 44231', email: 'rajesh@sharmaelectricals.in', businessName: 'Sharma Electricals', type: 'WHOLESALE', address: '14, Bhagirath Palace, Chandni Chowk, Delhi', status: 'ACTIVE', notes: 'Orders every Monday; prefers Polycab cables.' },
  { id: 2, name: 'Priya Nair', mobile: '98470 22156', email: 'priya@nairlighting.com', businessName: 'Nair Lighting Studio', type: 'RETAIL', address: 'MG Road, Kochi, Kerala', status: 'ACTIVE' },
  { id: 3, name: 'Amit Patel', mobile: '98980 77342', email: 'amit@pateltraders.co.in', businessName: 'Patel Traders', type: 'DISTRIBUTOR', address: 'GIDC Estate, Vatva, Ahmedabad, Gujarat', status: 'ACTIVE', notes: 'Gujarat distributor since 2023.' },
  { id: 4, name: 'Sunita Reddy', mobile: '97030 11894', email: 'sunita@reddyhomes.in', businessName: 'Reddy Home Solutions', type: 'RETAIL', address: 'Jubilee Hills, Hyderabad, Telangana', status: 'LEAD', notes: 'Asked for a quote on modular switches.' },
  { id: 5, name: 'Vikram Singh', mobile: '94140 55678', email: 'vikram@singhenterprises.in', businessName: 'Singh Enterprises', type: 'WHOLESALE', address: 'MI Road, Jaipur, Rajasthan', status: 'ACTIVE' },
  { id: 6, name: 'Kavitha Menon', mobile: '96330 88412', email: 'kavitha@menonbuilders.com', businessName: 'Menon Builders', type: 'DISTRIBUTOR', address: 'Whitefield, Bengaluru, Karnataka', status: 'LEAD', notes: 'New apartment project — bulk wiring enquiry.' },
  { id: 7, name: 'Arjun Mehta', mobile: '98200 33987', email: 'arjun@mehtaelectric.in', businessName: 'Mehta Electric Co.', type: 'WHOLESALE', address: 'Lamington Road, Mumbai, Maharashtra', status: 'ACTIVE' },
  { id: 8, name: 'Deepa Kulkarni', mobile: '98225 67103', businessName: 'Kulkarni Hardware', type: 'RETAIL', address: 'FC Road, Pune, Maharashtra', status: 'INACTIVE', notes: 'No orders since August; follow up in January.' },
];

const products: Product[] = [
  { id: 1, name: 'LED Bulb 9W (Pack of 10)', sku: 'LED-9W-10', category: 'Lighting', unitPrice: 549, currentStock: 1240, minStockAlert: 200, location: 'Aisle A-1' },
  { id: 2, name: 'Copper Wire 1.5 sq mm (90m Coil)', sku: 'WIR-15-90', category: 'Cables', unitPrice: 1850, currentStock: 186, minStockAlert: 50, location: 'Aisle B-3' },
  { id: 3, name: 'Modular Switch 6A (Pack of 20)', sku: 'SW-6A-20', category: 'Switchgear', unitPrice: 720, currentStock: 42, minStockAlert: 60, location: 'Aisle A-4' },
  { id: 4, name: 'MCB Single Pole 32A', sku: 'MCB-SP-32', category: 'Protection', unitPrice: 265, currentStock: 530, minStockAlert: 100, location: 'Aisle C-2' },
  { id: 5, name: 'Ceiling Fan 1200mm BLDC', sku: 'FAN-BLDC-48', category: 'Fans', unitPrice: 2899, currentStock: 74, minStockAlert: 25, location: 'Aisle D-1' },
  { id: 6, name: 'PVC Conduit Pipe 20mm (3m)', sku: 'PVC-20-3M', category: 'Conduit', unitPrice: 95, currentStock: 3200, minStockAlert: 500, location: 'Yard Rack 2' },
  { id: 7, name: 'Extension Board 4-Socket Surge', sku: 'EXT-4S-SG', category: 'Accessories', unitPrice: 649, currentStock: 18, minStockAlert: 40, location: 'Aisle A-2' },
  { id: 8, name: 'Distribution Board 8-Way', sku: 'DB-8W-MET', category: 'Protection', unitPrice: 1425, currentStock: 96, minStockAlert: 30, location: 'Aisle C-4' },
];

function challan(
  id: number,
  num: number,
  status: Challan['status'],
  customerId: number,
  lines: [number, number][],
): Challan {
  const customer = customers.find((c) => c.id === customerId)!;
  const items: ChallanItem[] = lines.map(([productId, quantity], i) => {
    const p = products.find((x) => x.id === productId)!;
    return { id: id * 100 + i + 1, productId, productName: p.name, sku: p.sku, quantity, unitPrice: p.unitPrice };
  });
  return {
    id,
    challanNumber: `CH-2026-${String(num).padStart(4, '0')}`,
    status,
    totalQuantity: items.reduce((s, i) => s + i.quantity, 0),
    totalAmount: items.reduce((s, i) => s + i.quantity * i.unitPrice, 0),
    customer: { id: customer.id, name: customer.name, businessName: customer.businessName },
    items,
  };
}

const challans: Challan[] = [
  challan(7, 1048, 'DRAFT', 6, [[2, 40], [6, 300], [8, 12]]),
  challan(6, 1047, 'DRAFT', 4, [[3, 25], [1, 60]]),
  challan(5, 1046, 'CONFIRMED', 1, [[2, 25], [4, 80], [1, 100]]),
  challan(4, 1045, 'CONFIRMED', 7, [[5, 18], [7, 30]]),
  challan(3, 1044, 'CONFIRMED', 3, [[6, 500], [3, 40], [8, 20]]),
  challan(2, 1043, 'CANCELLED', 5, [[1, 50]]),
  challan(1, 1042, 'CONFIRMED', 2, [[1, 40], [3, 15]]),
];

let nextCustomerId = 9;
let nextProductId = 9;
let nextChallanId = 8;
let nextChallanNum = 1049;

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

function paginate<T>(items: T[], params: URLSearchParams) {
  const total = items.length;
  const page = Math.max(1, Number(params.get('page') || 1));
  const limit = Math.max(1, Number(params.get('limit') || total || 1));
  const start = (page - 1) * limit;
  return { items: clone(items.slice(start, start + limit)), total };
}

function stats() {
  const confirmed = challans.filter((c) => c.status === 'CONFIRMED');
  return {
    totalCustomers: customers.length,
    activeLeads: customers.filter((c) => c.status === 'LEAD').length,
    totalProducts: products.length,
    lowStockProducts: products.filter((p) => p.currentStock <= p.minStockAlert).length,
    pendingChallans: challans.filter((c) => c.status === 'DRAFT').length,
    confirmedChallansToday: confirmed.length,
    totalRevenueToday: confirmed.reduce((s, c) => s + c.totalAmount, 0),
  };
}

function login(body: Record<string, unknown>) {
  const email = String(body.email || 'admin@test.com').toLowerCase();
  const role = email.includes('sales')
    ? 'SALES'
    : email.includes('warehouse')
      ? 'WAREHOUSE'
      : email.includes('accounts')
        ? 'ACCOUNTS'
        : 'ADMIN';
  const name =
    role === 'ADMIN'
      ? 'Pracheth Singh'
      : role === 'SALES'
        ? 'Demo Sales'
        : role === 'WAREHOUSE'
          ? 'Demo Warehouse'
          : 'Demo Accounts';
  return { token: 'demo-token', user: { id: 1, name, email, role } };
}

export async function demoRequest<T>(
  method: string,
  path: string,
  body?: Record<string, unknown>,
): Promise<T> {
  // A touch of latency so loading states behave like the real thing.
  await new Promise((r) => setTimeout(r, 120));

  const [pathname, query = ''] = path.split('?');
  const params = new URLSearchParams(query);
  const seg = pathname.split('/').filter(Boolean);
  const data = (body || {}) as Record<string, any>;

  if (method === 'POST' && pathname === '/auth/login') return login(data) as T;
  if (method === 'GET' && pathname === '/dashboard/stats') return stats() as T;

  if (seg[0] === 'customers') {
    if (method === 'GET' && seg.length === 1) {
      const q = (params.get('search') || '').toLowerCase();
      const filtered = customers.filter(
        (c) =>
          !q ||
          [c.name, c.mobile, c.businessName || '', c.email || '']
            .join(' ')
            .toLowerCase()
            .includes(q),
      );
      return paginate(filtered, params) as T;
    }
    if (method === 'POST' && seg.length === 1) {
      const created: Customer = { ...data, id: nextCustomerId++ } as Customer;
      customers.unshift(created);
      return clone(created) as T;
    }
    const id = Number(seg[1]);
    const existing = customers.find((c) => c.id === id);
    if (!existing) throw new Error('Customer not found');
    if (method === 'PUT') {
      Object.assign(existing, data, { id });
      return clone(existing) as T;
    }
    if (method === 'POST' && seg[2] === 'followup') {
      existing.notes = [existing.notes, String(data.note || '')].filter(Boolean).join('\n');
      return { ok: true } as T;
    }
    if (method === 'DELETE') {
      customers.splice(customers.indexOf(existing), 1);
      return undefined as T;
    }
  }

  if (seg[0] === 'products') {
    if (method === 'GET' && seg.length === 1) {
      const q = (params.get('search') || '').toLowerCase();
      let filtered = products.filter(
        (p) => !q || [p.name, p.sku, p.category].join(' ').toLowerCase().includes(q),
      );
      if (params.get('lowStock') === 'true') {
        filtered = filtered.filter((p) => p.currentStock <= p.minStockAlert);
      }
      return paginate(filtered, params) as T;
    }
    if (method === 'POST' && seg.length === 1) {
      const created: Product = { ...data, id: nextProductId++ } as Product;
      products.unshift(created);
      return clone(created) as T;
    }
    const id = Number(seg[1]);
    const existing = products.find((p) => p.id === id);
    if (!existing) throw new Error('Product not found');
    if (method === 'PUT') {
      Object.assign(existing, data, { id });
      return clone(existing) as T;
    }
    if (method === 'POST' && seg[2] === 'movements') {
      const qty = Number(data.quantity || 0);
      existing.currentStock =
        data.type === 'OUT'
          ? Math.max(0, existing.currentStock - qty)
          : existing.currentStock + qty;
      return clone(existing) as T;
    }
    if (method === 'DELETE') {
      products.splice(products.indexOf(existing), 1);
      return undefined as T;
    }
  }

  if (seg[0] === 'challans') {
    if (method === 'GET' && seg.length === 1) {
      const status = params.get('status');
      const filtered = challans.filter((c) => !status || c.status === status);
      return paginate(filtered, params) as T;
    }
    if (method === 'POST' && seg.length === 1) {
      const lines = (data.items || []) as { productId: number; quantity: number }[];
      const created = challan(
        nextChallanId++,
        nextChallanNum++,
        'DRAFT',
        Number(data.customerId),
        lines.map((l) => [l.productId, l.quantity] as [number, number]),
      );
      challans.unshift(created);
      return clone(created) as T;
    }
    const id = Number(seg[1]);
    const existing = challans.find((c) => c.id === id);
    if (!existing) throw new Error('Challan not found');
    if (method === 'POST' && seg[2] === 'confirm') {
      if (existing.status === 'DRAFT') {
        existing.status = 'CONFIRMED';
        for (const item of existing.items) {
          const p = products.find((x) => x.id === item.productId);
          if (p) p.currentStock = Math.max(0, p.currentStock - item.quantity);
        }
      }
      return clone(existing) as T;
    }
    if (method === 'POST' && seg[2] === 'cancel') {
      if (existing.status === 'CONFIRMED') {
        for (const item of existing.items) {
          const p = products.find((x) => x.id === item.productId);
          if (p) p.currentStock += item.quantity;
        }
      }
      existing.status = 'CANCELLED';
      return clone(existing) as T;
    }
    if (method === 'DELETE') {
      challans.splice(challans.indexOf(existing), 1);
      return undefined as T;
    }
  }

  throw new Error(`Demo mode: no handler for ${method} ${pathname}`);
}
