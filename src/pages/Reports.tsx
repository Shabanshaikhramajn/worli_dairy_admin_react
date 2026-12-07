import { useState } from 'react';
import { Card, ErrorNote, Loading } from '../components/ui';
import { inr, percent } from '../format';
import { useApi } from '../hooks';

interface Day { date: string; total: number; delivered: number; not_delivered: number; revenue_paise: number; discount_paise: number; not_delivered_rate: number }
interface Report { days: Day[]; totals: { revenue_paise: number; discount_paise: number; delivered: number; not_delivered: number; not_delivered_rate: number } }

const istToday = () => new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);
const shift = (d: string, n: number) => new Date(Date.parse(d) + n * 86_400_000).toISOString().slice(0, 10);

export function Reports() {
  const [to, setTo] = useState(istToday());
  const [from, setFrom] = useState(shift(istToday(), -6));
  const { data, error, loading } = useApi<Report>(`/admin/reports?from=${from}&to=${to}`);
  const max = Math.max(1, ...(data?.days.map((d) => d.revenue_paise) ?? [1]));

  return (
    <>
      <Card title="Range" actions={<><input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /><span>→</span><input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></>}>
        <ErrorNote message={error} />
        {loading && !data ? <Loading /> : data && (
          <div className="grid tiles">
            <div className="tile green"><div className="tile-value">{inr(data.totals.revenue_paise)}</div><div className="muted">Revenue (net of offers)</div></div>
            <div className="tile amber"><div className="tile-value">{inr(data.totals.discount_paise)}</div><div className="muted">Discounts given</div></div>
            <div className="tile blue"><div className="tile-value">{data.totals.delivered}</div><div className="muted">Deliveries made</div></div>
            <div className="tile red"><div className="tile-value">{percent(data.totals.not_delivered_rate)}</div><div className="muted">Not-delivered rate</div></div>
          </div>
        )}
      </Card>
      {data && (
        <Card title="Daily">
          <table>
            <thead><tr><th>Date</th><th>Revenue</th><th className="num">Scheduled</th><th className="num">Delivered</th><th className="num">Not delivered</th><th className="num">Not-delivered rate</th></tr></thead>
            <tbody>
              {data.days.map((d) => (
                <tr key={d.date}>
                  <td>{d.date}</td>
                  <td style={{ minWidth: 220 }}><div className="rev"><span style={{ width: `${(d.revenue_paise / max) * 100}%` }} /><b>{inr(d.revenue_paise)}</b></div></td>
                  <td className="num">{d.total}</td><td className="num">{d.delivered}</td><td className="num">{d.not_delivered}</td><td className="num">{percent(d.not_delivered_rate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </>
  );
}
