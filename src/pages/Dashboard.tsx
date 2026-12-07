import { CheckCircle2, Clock3, MessageSquareWarning, XCircle } from 'lucide-react';
import { Card, CountUp, ErrorNote, Loading } from '../components/ui';
import { useT } from '../i18n';
import { useApi } from '../hooks';

interface RouteRow { rider_id: number; rider_name: string; delivered: number; pending: number; not_delivered: number; late_synced: number; total: number }
interface Status { date: string; routes: RouteRow[]; totals: { delivered: number; pending: number; not_delivered: number; total: number } }

export function Dashboard() {
  const { t } = useT();
  const status = useApi<Status>('/admin/status', 5000);
  const customers = useApi<{ customers: any[] }>('/admin/customers', 30000);
  const complaints = useApi<{ complaints: any[] }>('/admin/complaints?status=open', 30000);
  const board = useApi<{ riders: any[] }>('/admin/leaderboard', 60000);

  if (status.loading) return <Loading />;
  if (!status.data) return <ErrorNote message={status.error} />;
  const { totals, routes, date } = status.data;
  // The headline number: of the stops due today, how many have been delivered. (Why this one: see README.)
  const rate = totals.total ? totals.delivered / totals.total : 0;
  const unassigned = (customers.data?.customers ?? []).filter((c) => !c.rider_id && c.subscriptions.length).length;
  const lowBalance = (customers.data?.customers ?? []).filter((c) => c.balance_paise < 0).length;

  return (
    <>
      <div className="grid hero">
        <Card className="hero-card">
          <div className="muted">{t('Delivered so far')} · {date}</div>
          <div className="hero-number"><CountUp value={rate * 100} format={(n) => `${n.toFixed(rate > 0 && rate < 0.1 ? 1 : 0)}%`} /></div>
          <div className="bar"><span style={{ width: `${rate * 100}%` }} /></div>
          <div className="muted">{totals.delivered} / {totals.total} {t('stops delivered before the 7:00 AM lockout')}</div>
        </Card>
        <div className="grid tiles">
          <Tile label={t('Delivered')} value={totals.delivered} tone="green" icon={<CheckCircle2 size={22} />} delay={0} />
          <Tile label={t('Pending')} value={totals.pending} tone="amber" icon={<Clock3 size={22} />} delay={80} />
          <Tile label={t('Not delivered')} value={totals.not_delivered} tone="red" icon={<XCircle size={22} />} delay={160} />
          <Tile label={t('Open complaints')} value={complaints.data?.complaints.length ?? '–'} tone="blue" icon={<MessageSquareWarning size={22} />} delay={240} />
        </div>
      </div>

      {(unassigned > 0 || lowBalance > 0) && (
        <div className="alerts">
          {unassigned > 0 && <div className="alert">⚠️ {unassigned} customer(s) with a subscription have no rider. <a href="#/riders">{t('Assign routes')}</a></div>}
          {lowBalance > 0 && <div className="alert">💸 {lowBalance} customer(s) have a negative wallet balance. <a href="#/customers">{t('Review')}</a></div>}
        </div>
      )}

      <Card title={t('Routes — updates every 5 seconds')}>
        <table>
          <thead><tr><th>{t('Route')}</th><th>{t('Progress')}</th><th className="num">{t('Delivered')}</th><th className="num">{t('Pending')}</th><th className="num">{t('Not delivered')}</th><th className="num">{t('Synced late')}</th></tr></thead>
          <tbody>
            {routes.map((r) => (
              <tr key={r.rider_id}>
                <td><b>{r.rider_name}</b></td>
                <td style={{ minWidth: 160 }}>
                  <div className="bar stack">
                    <span className="g" style={{ width: `${(r.delivered / r.total) * 100}%` }} />
                    <span className="r" style={{ width: `${(r.not_delivered / r.total) * 100}%` }} />
                  </div>
                </td>
                <td className="num">{r.delivered}</td><td className="num">{r.pending}</td><td className="num">{r.not_delivered}</td><td className="num">{r.late_synced}</td>
              </tr>
            ))}
            {routes.length === 0 && <tr><td colSpan={6} className="muted">{t('No deliveries scheduled for today.')}</td></tr>}
          </tbody>
        </table>
      </Card>

      <Card title={t('Rider leaderboard — routes finished 15+ minutes before the lockout')}>
        <table>
          <thead><tr><th>{t('Rider')}</th><th className="num">{t('Streak')}</th><th className="num">{t('Early days (last 14)')}</th></tr></thead>
          <tbody>
            {(board.data?.riders ?? []).map((r) => <tr key={r.rider_id}><td>{r.name}</td><td className="num">🔥 {r.streak}</td><td className="num">{r.early_days}</td></tr>)}
          </tbody>
        </table>
      </Card>
    </>
  );
}

function Tile({ label, value, tone, icon, delay }: { label: string; value: number | string; tone: string; icon: React.ReactNode; delay: number }) {
  return (
    <div className={`tile ${tone}`} style={{ animationDelay: `${delay}ms` }}>
      <div className="tile-icon">{icon}</div>
      <div className="tile-value">{typeof value === 'number' ? <CountUp value={value} /> : value}</div>
      <div className="muted">{label}</div>
    </div>
  );
}
