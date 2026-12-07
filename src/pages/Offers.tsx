import { useState } from 'react';
import { api } from '../api';
import { Badge, Card, ErrorNote, Field, Loading, Modal } from '../components/ui';
import { inr, toPaise } from '../format';
import { useApi } from '../hooks';

interface Offer {
  id: number; name: string; description: string; type: 'recharge_bonus' | 'intro_price' | 'percent_off'; value: number; min_amount_paise: number;
  category: string | null; new_customers_only: boolean; start_date: string; end_date: string; usage_limit_per_customer: number; active: boolean;
  customers: number; redemptions: number; total_discount_paise: number;
}

const TYPE_LABEL = { recharge_bonus: 'Recharge bonus', intro_price: 'Intro price', percent_off: 'Percent off' };
const describeValue = (o: Offer) =>
  o.type === 'percent_off' ? `${o.value}% off` : o.type === 'intro_price' ? `${inr(o.value)} per pack` : `${inr(o.value)} bonus on ≥ ${inr(o.min_amount_paise)}`;

export function Offers() {
  const { data, error, loading, reload } = useApi<{ offers: Offer[] }>('/admin/offers', 15000);
  const [editing, setEditing] = useState<Partial<Offer> | null>(null);
  const today = new Date().toISOString().slice(0, 10);
  const status = (o: Offer) => (!o.active ? <Badge>Off</Badge> : o.end_date < today ? <Badge tone="red">Ended</Badge> : o.start_date > today ? <Badge tone="blue">Scheduled</Badge> : <Badge tone="green">Live</Badge>);

  return (
    <Card title="Offers" actions={<button className="btn primary" onClick={() => setEditing({ type: 'percent_off', active: true, usage_limit_per_customer: 1, start_date: today, end_date: today })}>+ New offer</button>}>
      <ErrorNote message={error} />
      {loading ? <Loading /> : (
        <table>
          <thead><tr><th>Offer</th><th>Rule</th><th>Window</th><th className="num">Limit / customer</th><th className="num">Customers</th><th className="num">Total discount given</th><th>Status</th><th /></tr></thead>
          <tbody>
            {data?.offers.map((o) => (
              <tr key={o.id}>
                <td><b>{o.name}</b><div className="muted small">{TYPE_LABEL[o.type]}{o.new_customers_only ? ' · new customers' : ''}{o.category ? ` · ${o.category}` : ''}</div></td>
                <td>{describeValue(o)}</td>
                <td className="small">{o.start_date} → {o.end_date}</td>
                <td className="num">{o.usage_limit_per_customer}</td>
                <td className="num">{o.customers} <span className="muted small">({o.redemptions} uses)</span></td>
                <td className="num"><b>{inr(o.total_discount_paise)}</b></td>
                <td>{status(o)}</td>
                <td className="actions">
                  <button className="btn" onClick={() => setEditing(o)}>Edit</button>{' '}
                  <button className="btn ghost" onClick={async () => { await api('PATCH', `/admin/offers/${o.id}`, { active: !o.active }); reload(); }}>{o.active ? 'Switch off' : 'Switch on'}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {editing && <OfferForm offer={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
    </Card>
  );
}

function OfferForm({ offer, onClose, onSaved }: { offer: Partial<Offer>; onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState(offer.name ?? '');
  const [description, setDescription] = useState(offer.description ?? '');
  const [type, setType] = useState<Offer['type']>(offer.type ?? 'percent_off');
  const isPercent = type === 'percent_off';
  const [value, setValue] = useState(offer.value !== undefined ? String(isPercent ? offer.value : offer.value / 100) : '');
  const [min, setMin] = useState(offer.min_amount_paise ? String(offer.min_amount_paise / 100) : '');
  const [category, setCategory] = useState(offer.category ?? '');
  const [newOnly, setNewOnly] = useState(offer.new_customers_only ?? false);
  const [start, setStart] = useState(offer.start_date ?? '');
  const [end, setEnd] = useState(offer.end_date ?? '');
  const [limit, setLimit] = useState(String(offer.usage_limit_per_customer ?? 1));
  const [error, setError] = useState<string | null>(null);

  async function save() {
    try {
      const body = {
        name, description, type,
        value: isPercent ? Number(value) : toPaise(value),
        min_amount_paise: type === 'recharge_bonus' ? toPaise(min || 0) : 0,
        category: category || null, new_customers_only: newOnly, start_date: start, end_date: end,
        usage_limit_per_customer: Number(limit),
      };
      if (offer.id) await api('PATCH', `/admin/offers/${offer.id}`, body);
      else await api('POST', '/admin/offers', body);
      onSaved();
    } catch (e: any) {
      setError(e.message);
    }
  }

  return (
    <Modal title={offer.id ? 'Edit offer' : 'New offer'} onClose={onClose}>
      <div className="form">
        <Field label="Name"><input value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <Field label="Description (shown to customers)"><input value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
        <Field label="Type">
          <select value={type} onChange={(e) => setType(e.target.value as Offer['type'])}>
            <option value="percent_off">Percent off a delivery</option>
            <option value="intro_price">Intro price per pack (e.g. ₹1 milk)</option>
            <option value="recharge_bonus">Bonus credit on a recharge</option>
          </select>
        </Field>
        <Field label={isPercent ? 'Percent off (1–100)' : type === 'intro_price' ? 'Price per pack (₹)' : 'Bonus amount (₹)'}><input value={value} onChange={(e) => setValue(e.target.value)} inputMode="decimal" /></Field>
        {type === 'recharge_bonus' && <Field label="Minimum recharge (₹)"><input value={min} onChange={(e) => setMin(e.target.value)} inputMode="decimal" /></Field>}
        {type !== 'recharge_bonus' && (
          <Field label="Applies to"><select value={category} onChange={(e) => setCategory(e.target.value)}><option value="">All products</option><option value="milk">Milk only</option><option value="dairy">Other dairy only</option></select></Field>
        )}
        <label className="check"><input type="checkbox" checked={newOnly} onChange={(e) => setNewOnly(e.target.checked)} /> New customers only</label>
        <div className="row wrap">
          <Field label="Starts"><input type="date" value={start} onChange={(e) => setStart(e.target.value)} /></Field>
          <Field label="Ends"><input type="date" value={end} onChange={(e) => setEnd(e.target.value)} /></Field>
        </div>
        <Field label="Usage limit per customer" hint={type === 'intro_price' ? 'For an intro price this is the number of deliveries at the special price.' : 'How many times one customer can benefit.'}><input value={limit} onChange={(e) => setLimit(e.target.value)} inputMode="numeric" /></Field>
        <ErrorNote message={error} />
        <button className="btn primary" onClick={save}>Save offer</button>
      </div>
    </Modal>
  );
}
