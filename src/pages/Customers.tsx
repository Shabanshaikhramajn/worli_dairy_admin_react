import { useState } from 'react';
import { api } from '../api';
import { Badge, Card, ErrorNote, Field, Loading, Modal } from '../components/ui';
import { describeFrequency, inr, toPaise } from '../format';
import { useApi } from '../hooks';

interface Customer {
  id: number; name: string | null; phone: string; address: string | null; rider_name: string | null; balance_paise: number;
  subscriptions: { id: number; product_name: string; unit: string; qty: number; frequency: string; weekdays: number[] }[];
}

export function Customers() {
  const { data, error, loading, reload } = useApi<{ customers: Customer[] }>('/admin/customers', 20000);
  const [q, setQ] = useState('');
  const [target, setTarget] = useState<Customer | null>(null);
  const rows = (data?.customers ?? []).filter((c) => `${c.name} ${c.phone} ${c.address}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <Card title={`Customers (${data?.customers.length ?? 0})`} actions={<input placeholder="Search name, phone, area…" value={q} onChange={(e) => setQ(e.target.value)} />}>
      <ErrorNote message={error} />
      {loading ? <Loading /> : (
        <table>
          <thead><tr><th>Customer</th><th>Subscriptions</th><th>Rider</th><th className="num">Wallet</th><th /></tr></thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id}>
                <td><b>{c.name ?? 'New customer'}</b><div className="muted small">{c.phone} · {c.address ?? 'No address yet'}</div></td>
                <td>{c.subscriptions.length === 0 ? <span className="muted">None</span> : c.subscriptions.map((s) => <div key={s.id} className="small">{s.qty} × {s.product_name} {s.unit} <span className="muted">({describeFrequency(s)})</span></div>)}</td>
                <td>{c.rider_name ?? (c.subscriptions.length ? <Badge tone="amber">Unassigned</Badge> : '—')}</td>
                <td className="num"><Badge tone={c.balance_paise < 0 ? 'red' : c.balance_paise < 20000 ? 'amber' : 'green'}>{inr(c.balance_paise)}</Badge></td>
                <td className="actions"><button className="btn" onClick={() => setTarget(c)}>Adjust wallet</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {target && <AdjustWallet customer={target} onClose={() => setTarget(null)} onDone={() => { setTarget(null); reload(); }} />}
    </Card>
  );
}

function AdjustWallet({ customer, onClose, onDone }: { customer: Customer; onClose: () => void; onDone: () => void }) {
  const [type, setType] = useState<'credit' | 'debit'>('credit');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [key] = useState(() => crypto.randomUUID()); // double-clicking Save can never post twice

  async function save() {
    try {
      await api('POST', `/admin/customers/${customer.id}/wallet`, { type, amount_paise: toPaise(amount), reason, key });
      onDone();
    } catch (e: any) {
      setError(e.message);
    }
  }

  return (
    <Modal title={`Adjust wallet — ${customer.name ?? customer.phone}`} onClose={onClose}>
      <div className="form">
        <p className="muted">Current balance: <b>{inr(customer.balance_paise)}</b></p>
        <Field label="Type"><select value={type} onChange={(e) => setType(e.target.value as 'credit' | 'debit')}><option value="credit">Credit (add money)</option><option value="debit">Debit (remove money)</option></select></Field>
        <Field label="Amount (₹)"><input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" /></Field>
        <Field label="Reason (required)" hint="Shown to the customer on their wallet statement."><input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Goodwill for a late delivery" /></Field>
        <ErrorNote message={error} />
        <button className="btn primary" onClick={save}>Post {type}</button>
      </div>
    </Modal>
  );
}
