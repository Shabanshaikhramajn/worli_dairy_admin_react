import { useState } from 'react';
import { downloadCsv } from '../api';
import { Badge, Card, ErrorNote, Loading } from '../components/ui';
import { useApi } from '../hooks';
import { istDateTime } from '../format';

const tomorrowIst = () => {
  const ms = Date.now() + 330 * 60_000 + 86_400_000;
  return new Date(ms).toISOString().slice(0, 10);
};

export function Demand() {
  const [date, setDate] = useState(tomorrowIst());
  const { data, error, loading } = useApi<{ date: string; locked: boolean; lock_at: number; customers: number; rows: { product_id: number; name: string; unit: string; qty: number }[] }>(`/admin/demand?date=${date}`, 10000);
  const [err, setErr] = useState<string | null>(null);
  const total = data?.rows.reduce((s, r) => s + r.qty, 0) ?? 0;

  return (
    <Card
      title="Procurement & packing sheet"
      actions={
        <>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <button className="btn" onClick={() => downloadCsv(`/admin/demand?date=${date}&format=csv`, `demand-${date}.csv`).catch((e) => setErr(e.message))}>⬇ Export CSV</button>
        </>
      }
    >
      <ErrorNote message={error || err} />
      {loading && !data ? <Loading /> : data && (
        <>
          <p>
            {data.locked ? <Badge tone="green">🔒 Locked</Badge> : <Badge tone="amber">Live — still changing</Badge>}{' '}
            <span className="muted">
              {data.locked ? `Locked at ${istDateTime(data.lock_at)}. Customers can no longer change this day.` : `Locks at ${istDateTime(data.lock_at)}. Quantities move as customers skip, pause or add items.`}
            </span>
          </p>
          <table>
            <thead><tr><th>Product</th><th>Unit</th><th className="num">Quantity to procure</th></tr></thead>
            <tbody>
              {data.rows.map((r) => <tr key={r.product_id}><td><b>{r.name}</b></td><td>{r.unit}</td><td className="num big">{r.qty}</td></tr>)}
              {data.rows.length === 0 && <tr><td colSpan={3} className="muted">Nothing scheduled for this day.</td></tr>}
            </tbody>
            <tfoot><tr><td colSpan={2}>{data.customers} stops</td><td className="num">{total} units</td></tr></tfoot>
          </table>
        </>
      )}
    </Card>
  );
}
