import { useEffect, useState } from 'react';
import { api } from '../api';
import { Card, ErrorNote, Field, Loading } from '../components/ui';
import { useApi } from '../hooks';

const todayIst = () => new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);

export function Settings() {
  const { data, loading, reload } = useApi<{ cutoffTime: string; lockoutTime: string; lateSyncGraceMinutes: number; earliest_editable_date: string }>('/admin/settings');
  const [cutoff, setCutoff] = useState('');
  const [lockout, setLockout] = useState('');
  const [grace, setGrace] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (data) {
      setCutoff(data.cutoffTime);
      setLockout(data.lockoutTime);
      setGrace(String(data.lateSyncGraceMinutes));
    }
  }, [data]);

  async function save() {
    setError(null);
    setMsg(null);
    try {
      await api('PUT', '/admin/settings', { cutoffTime: cutoff, lockoutTime: lockout, lateSyncGraceMinutes: Number(grace) });
      setMsg('Saved. The new times apply immediately.');
      reload();
    } catch (e: any) {
      setError(e.message);
    }
  }

  return (
    <>
      <Card title="Operating times (IST)">
        {loading ? <Loading /> : (
          <div className="form">
            <Field label="Order cutoff" hint="Orders for tomorrow lock at this time tonight. Default 20:00."><input type="time" value={cutoff} onChange={(e) => setCutoff(e.target.value)} /></Field>
            <Field label="Rider lockout" hint="After this time riders cannot mark Delivered; open stops become “missed delivery window” and customers are not charged. Default 07:00."><input type="time" value={lockout} onChange={(e) => setLockout(e.target.value)} /></Field>
            <Field label="Offline sync grace (minutes)" hint="How long after the lockout a delivery recorded offline before the lockout can still be accepted when the rider’s phone syncs."><input value={grace} onChange={(e) => setGrace(e.target.value)} inputMode="numeric" /></Field>
            <ErrorNote message={error} />
            {msg && <p className="ok">{msg}</p>}
            <button className="btn primary" onClick={save}>Save settings</button>
          </div>
        )}
      </Card>
      <TimeMachine />
    </>
  );
}

function TimeMachine() {
  const { data, reload } = useApi<{ enabled: boolean; now_ist: string; shifted: boolean }>('/admin/dev/clock', 5000);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  if (!data) return null;

  async function run(label: string, fn: () => Promise<unknown>) {
    setError(null);
    try {
      await fn();
      setNote(label);
      reload();
    } catch (e: any) {
      setError(e.message);
    }
  }
  const setClock = (ist_time: string, day = todayIst()) => api('POST', '/admin/dev/clock', { ist_date: day, ist_time });

  return (
    <Card title="Demo time machine">
      <p className="muted">
        For reviewers: the cutoff and lockout depend on the clock, so this moves the <b>server’s</b> clock (it affects everyone while on).
        Server time now: <b>{data.now_ist}</b> {data.shifted ? '(moved)' : '(real time)'}.
      </p>
      {!data.enabled ? <p>Dev tools are switched off on this server (DEV_TOOLS=0).</p> : (
        <div className="row wrap">
          <button className="btn primary" onClick={() => run('It is now 5:30 AM today and today’s route has been reset to “nothing delivered yet”.', async () => { await setClock('05:30'); await api('POST', '/admin/dev/reset-day', { date: todayIst() }); })}>🌅 Start demo morning (5:30 AM, fresh route)</button>
          <button className="btn" onClick={() => run('Clock set to 6:59 AM today.', () => setClock('06:59'))}>Jump to 6:59 AM</button>
          <button className="btn" onClick={() => run('Clock set to 7:00 AM today — open stops are now “missed delivery window”.', () => setClock('07:00'))}>Jump to 7:00 AM (lockout)</button>
          <button className="btn" onClick={() => run('Clock set to 7:59 PM — one minute before the cutoff.', () => setClock('19:59'))}>7:59 PM</button>
          <button className="btn" onClick={() => run('Clock set to 8:00 PM — tomorrow’s order is now locked.', () => setClock('20:00'))}>8:00 PM (cutoff)</button>
          <button className="btn ghost" onClick={() => run('Back to real time.', () => api('POST', '/admin/dev/clock', { reset: true }))}>↩ Real time</button>
        </div>
      )}
      <ErrorNote message={error} />
      {note && <p className="ok">{note}</p>}
      <p className="muted small">“Start demo morning” deletes today’s delivered/missed results (and the wallet lines they created) so a route can be walked again from the start.</p>
    </Card>
  );
}
