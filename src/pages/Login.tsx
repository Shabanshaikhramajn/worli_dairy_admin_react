import { ArrowRight, Milk } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { api, setToken } from '../api';
import { ErrorNote } from '../components/ui';
import { PrefsMenu } from '../components/PrefsMenu';
import { useT } from '../i18n';

export function Login({ onDone }: { onDone: () => void }) {
  const { t } = useT();
  const [phone, setPhone] = useState('9999999999');
  const [otp, setOtp] = useState('123456');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await api<{ token: string; user: { role: string } }>('POST', '/auth/login', { phone, otp });
      if (res.user.role !== 'admin') throw new Error(t('This phone number is not an admin account.'));
      setToken(res.token);
      onDone();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login">
      <div className="login-hero">
        <span className="blob a" /><span className="blob b" /><span className="blob c" />
        <svg className="bottle" width="120" height="170" viewBox="0 0 120 170" aria-hidden>
          <rect x="38" y="4" width="44" height="22" rx="8" fill="#fff" opacity=".95" />
          <path d="M40 26h40v22c0 10 24 18 24 44v52c0 12-8 20-20 20H36c-12 0-20-8-20-20V92c0-26 24-34 24-44z" fill="#fff" opacity=".95" />
          <rect x="30" y="84" width="60" height="44" rx="10" fill="#2f8bea" opacity=".18" />
          <circle cx="60" cy="106" r="10" fill="#2f5bea" />
        </svg>
        <div className="brand" style={{ padding: 0 }}><span className="brand-mark" style={{ background: 'rgba(255,255,255,.22)' }}><Milk size={22} /></span>{t('Dairy Admin')}</div>
        <h2>{t('Fresh milk, run properly.')}</h2>
        <p>{t('Track every delivery, rider and rupee from one screen.')}</p>
      </div>
      <div className="login-side">
        <div className="prefs"><PrefsMenu /></div>
        <form className="card login-card" onSubmit={submit}>
          <h1>{t('Sign in')}</h1>
          <p className="muted" style={{ margin: 0 }}>{t('Sign in with the admin phone number. The OTP is a fixed mock value.')}</p>
          <label className="field"><span>{t('Phone number')}</span><input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="numeric" maxLength={10} /></label>
          <label className="field"><span>{t('OTP')}</span><input value={otp} onChange={(e) => setOtp(e.target.value)} inputMode="numeric" maxLength={6} /></label>
          <ErrorNote message={error} />
          <button className="btn primary" disabled={busy} style={{ justifyContent: 'center' }}>{busy ? t('Signing in…') : t('Sign in')} {!busy && <ArrowRight size={18} />}</button>
          <small className="muted">{t('Demo admin: 9999999999 · OTP 123456')}</small>
        </form>
      </div>
    </div>
  );
}
