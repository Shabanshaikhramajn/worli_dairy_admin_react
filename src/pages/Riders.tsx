import { useEffect, useState } from 'react';
import { api } from '../api';
import { Badge, Card, ErrorNote, Field, Loading } from '../components/ui';
import { useApi } from '../hooks';

interface Rider { id: number; name: string; phone: string; customers: number }
interface Customer { id: number; name: string | null; address: string | null; rider_id: number | null; rider_name: string | null; route_seq: number; subscriptions: unknown[] }

export function Riders() {
  const riders = useApi<{ riders: Rider[] }>('/admin/riders');
  const customers = useApi<{ customers: Customer[] }>('/admin/customers');
  const [selected, setSelected] = useState<number | null>(null);
  const [route, setRoute] = useState<number[]>([]);
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const riderList = riders.data?.riders ?? [];
  const all = customers.data?.customers ?? [];
  const byId = new Map(all.map((c) => [c.id, c]));

  useEffect(() => {
    if (selected === null && riderList.length) setSelected(riderList[0].id);
  }, [riderList, selected]);

  // Whenever the rider or the data changes, load that rider's saved order into the editor.
  useEffect(() => {
    if (selected === null) return;
    setRoute(all.filter((c) => c.rider_id === selected).sort((a, b) => a.route_seq - b.route_seq).map((c) => c.id));
  }, [selected, customers.data]); // eslint-disable-line react-hooks/exhaustive-deps

  const move = (i: number, d: number) => {
    const next = [...route];
    const j = i + d;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    setRoute(next);
  };

  async function save() {
    if (selected === null) return;
    setError(null);
    try {
      const removed = all.filter((c) => c.rider_id === selected && !route.includes(c.id));
      for (const c of removed) await api('POST', `/admin/customers/${c.id}/unassign`);
      await api('PUT', `/admin/riders/${selected}/route`, { customer_ids: route });
      setNote('Route saved. Today’s pending stops and tomorrow’s locked order follow it immediately.');
      customers.reload();
      riders.reload();
    } catch (e: any) {
      setError(e.message);
    }
  }

  const available = all.filter((c) => !route.includes(c.id));

  return (
    <>
      <AddRider onAdded={() => riders.reload()} />
      <Card title="Route builder">
        {riders.loading || customers.loading ? <Loading /> : (
          <>
            <div className="row wrap">
              {riderList.map((r) => (
                <button key={r.id} className={`btn ${selected === r.id ? 'primary' : ''}`} onClick={() => { setSelected(r.id); setNote(null); }}>{r.name} · {r.customers}</button>
              ))}
            </div>
            <div className="two-col">
              <div>
                <h3>On this route ({route.length}) — in delivery order</h3>
                <ol className="route-list">
                  {route.map((id, i) => {
                    const c = byId.get(id);
                    return (
                      <li key={id}>
                        <span className="seq">{i + 1}</span>
                        <span className="grow"><b>{c?.name ?? 'Customer'}</b><div className="muted small">{c?.address}</div></span>
                        <button className="btn ghost" onClick={() => move(i, -1)} aria-label="Move up">↑</button>
                        <button className="btn ghost" onClick={() => move(i, 1)} aria-label="Move down">↓</button>
                        <button className="btn ghost" onClick={() => setRoute(route.filter((x) => x !== id))} aria-label="Remove">✕</button>
                      </li>
                    );
                  })}
                  {route.length === 0 && <li className="muted">No customers yet.</li>}
                </ol>
              </div>
              <div>
                <h3>Add customers</h3>
                <ul className="route-list">
                  {available.map((c) => (
                    <li key={c.id}>
                      <span className="grow"><b>{c.name ?? 'New customer'}</b><div className="muted small">{c.address ?? 'No address'}</div></span>
                      {c.rider_name ? <Badge>{c.rider_name}</Badge> : c.subscriptions.length ? <Badge tone="amber">Unassigned</Badge> : null}
                      <button className="btn" onClick={() => setRoute([...route, c.id])}>Add</button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <ErrorNote message={error} />
            {note && <p className="ok">{note}</p>}
            <button className="btn primary" onClick={save} disabled={selected === null}>Save route</button>
          </>
        )}
      </Card>
    </>
  );
}

function AddRider({ onAdded }: { onAdded: () => void }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  async function add() {
    setError(null);
    setDone(null);
    try {
      await api('POST', '/admin/riders', { name, phone });
      setDone(`${name} can now sign in to the rider app with ${phone} (OTP 123456).`);
      setName('');
      setPhone('');
      onAdded();
    } catch (e: any) {
      setError(e.message);
    }
  }

  return (
    <Card title="Add a rider">
      <div className="row wrap end">
        <Field label="Name"><input value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <Field label="Phone (10 digits)"><input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="numeric" maxLength={10} /></Field>
        <button className="btn primary" onClick={add}>Add rider</button>
      </div>
      <ErrorNote message={error} />
      {done && <p className="ok">{done}</p>}
    </Card>
  );
}
