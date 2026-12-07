import { useState } from 'react';
import { api } from '../api';
import { Badge, Card, ErrorNote, Field, Loading, Modal } from '../components/ui';
import { inr, istDateTime, toPaise } from '../format';
import { useApi } from '../hooks';

interface Complaint { id: number; customer_name: string; phone: string; delivery_date: string | null; type: string; note: string | null; photo_url: string | null; status: 'open' | 'resolved'; resolution_note: string | null; refund_paise: number; created_at: number }

export function Complaints() {
  const { data, error, loading, reload } = useApi<{ complaints: Complaint[] }>('/admin/complaints', 15000);
  const [target, setTarget] = useState<Complaint | null>(null);

  return (
    <Card title="Complaint queue">
      <ErrorNote message={error} />
      {loading ? <Loading /> : (
        <table>
          <thead><tr><th>Customer</th><th>Issue</th><th>Photo</th><th>Raised</th><th>Status</th><th /></tr></thead>
          <tbody>
            {data?.complaints.map((c) => (
              <tr key={c.id}>
                <td><b>{c.customer_name}</b><div className="muted small">{c.phone}</div></td>
                <td><Badge tone={c.type === 'other' ? 'grey' : 'amber'}>{c.type}</Badge> <span className="small muted">{c.delivery_date}</span><div>{c.note}</div></td>
                <td>{c.photo_url ? <a href={c.photo_url} target="_blank" rel="noreferrer"><img className="thumb" src={c.photo_url} alt="Complaint" /></a> : <span className="muted">—</span>}</td>
                <td className="small">{istDateTime(c.created_at)}</td>
                <td>{c.status === 'open' ? <Badge tone="red">Open</Badge> : <Badge tone="green">Resolved{c.refund_paise ? ` · refunded ${inr(c.refund_paise)}` : ''}</Badge>}</td>
                <td className="actions">{c.status === 'open' && <button className="btn primary" onClick={() => setTarget(c)}>Resolve</button>}</td>
              </tr>
            ))}
            {data?.complaints.length === 0 && <tr><td colSpan={6} className="muted">No complaints.</td></tr>}
          </tbody>
        </table>
      )}
      {target && <Resolve complaint={target} onClose={() => setTarget(null)} onDone={() => { setTarget(null); reload(); }} />}
    </Card>
  );
}

function Resolve({ complaint, onClose, onDone }: { complaint: Complaint; onClose: () => void; onDone: () => void }) {
  const [note, setNote] = useState('');
  const [refund, setRefund] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function resolve() {
    try {
      await api('POST', `/admin/complaints/${complaint.id}/resolve`, { note, refund_paise: refund ? toPaise(refund) : 0 });
      onDone();
    } catch (e: any) {
      setError(e.message);
    }
  }

  return (
    <Modal title={`Resolve complaint #${complaint.id}`} onClose={onClose}>
      <div className="form">
        <p>{complaint.customer_name}: “{complaint.note}”</p>
        <Field label="Message to the customer"><input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Sorry about that — we’ve refunded the pack." /></Field>
        <Field label="Refund to wallet (₹, optional)" hint="Credits the customer’s wallet and shows on their statement."><input value={refund} onChange={(e) => setRefund(e.target.value)} inputMode="decimal" /></Field>
        <ErrorNote message={error} />
        <button className="btn primary" onClick={resolve}>{refund ? 'Refund & resolve' : 'Resolve'}</button>
      </div>
    </Modal>
  );
}
