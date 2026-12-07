import { BarChart3, ClipboardList, LogOut, type LucideIcon, Megaphone, Milk, Package, Settings as SettingsIcon, Tag, TrendingUp, Truck, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getToken, setToken } from './api';
import { PrefsMenu } from './components/PrefsMenu';
import { useT } from './i18n';
import { useApi } from './hooks';
import { Complaints } from './pages/Complaints';
import { Customers } from './pages/Customers';
import { Dashboard } from './pages/Dashboard';
import { Demand } from './pages/Demand';
import { Login } from './pages/Login';
import { Offers } from './pages/Offers';
import { Products } from './pages/Products';
import { Reports } from './pages/Reports';
import { Riders } from './pages/Riders';
import { Settings } from './pages/Settings';

const PAGES: { id: string; label: string; Icon: LucideIcon; render: () => React.ReactElement }[] = [
  { id: 'dashboard', label: 'Today', Icon: BarChart3, render: () => <Dashboard /> },
  { id: 'demand', label: 'Demand sheet', Icon: ClipboardList, render: () => <Demand /> },
  { id: 'customers', label: 'Customers', Icon: Users, render: () => <Customers /> },
  { id: 'riders', label: 'Riders & routes', Icon: Truck, render: () => <Riders /> },
  { id: 'products', label: 'Products', Icon: Package, render: () => <Products /> },
  { id: 'offers', label: 'Offers', Icon: Tag, render: () => <Offers /> },
  { id: 'complaints', label: 'Complaints', Icon: Megaphone, render: () => <Complaints /> },
  { id: 'reports', label: 'Reports', Icon: TrendingUp, render: () => <Reports /> },
  { id: 'settings', label: 'Settings', Icon: SettingsIcon, render: () => <Settings /> },
];

const pageFromHash = () => PAGES.find((p) => `#/${p.id}` === window.location.hash)?.id ?? 'dashboard';

export function App() {
  const { t } = useT();
  const [authed, setAuthed] = useState(Boolean(getToken()));
  const [page, setPage] = useState<string>(pageFromHash());

  useEffect(() => {
    const onHash = () => setPage(pageFromHash());
    const onLogout = () => setAuthed(false);
    window.addEventListener('hashchange', onHash);
    window.addEventListener('dairy-logout', onLogout);
    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('dairy-logout', onLogout);
    };
  }, []);

  if (!authed) return <Login onDone={() => setAuthed(true)} />;
  const current = PAGES.find((p) => p.id === page) ?? PAGES[0];

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark"><Milk size={22} /></span><span>{t('Dairy Admin')}</span></div>
        <nav>
          {PAGES.map(({ id, label, Icon }) => (
            <a key={id} href={`#/${id}`} className={id === current.id ? 'active' : ''}>
              <Icon size={20} aria-hidden /> {t(label)}
            </a>
          ))}
        </nav>
        <div className="sidebar-foot">
          <button className="btn ghost signout" onClick={() => { setToken(null); setAuthed(false); }}><LogOut size={18} /> {t('Sign out')}</button>
        </div>
      </aside>
      <main>
        <ClockBanner />
        <div className="topbar">
          {/* The key makes the title and the page below it replay their entrance animation on every navigation. */}
          <h1 key={`h-${current.id}`}>{t(current.label)}</h1>
          <PrefsMenu />
        </div>
        <div className="page" key={current.id}>{current.render()}</div>
      </main>
    </div>
  );
}

/** Shows a loud banner whenever the server clock has been moved with the time machine. */
function ClockBanner() {
  const { t } = useT();
  const { data } = useApi<{ shifted: boolean; now_ist: string }>('/admin/dev/clock', 10000);
  if (!data?.shifted) return null;
  return <div className="banner">⏱ {t('Demo clock is on')} — <b>{data.now_ist}</b>. Reset it in {t('Settings')}.</div>;
}
