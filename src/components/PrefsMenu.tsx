import { Languages, Monitor, Moon, Sun } from 'lucide-react';
import { useT } from '../i18n';
import { useTheme } from '../theme';

/** Language (English / हिन्दी) and theme (system / light / dark) switches. */
export function PrefsMenu() {
  const { lang, setLang, t } = useT();
  const { mode, setMode } = useTheme();
  return (
    <div className="prefs" role="group" aria-label={t('Preferences')}>
      <div className="seg" aria-label={t('Language')}>
        <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}><Languages size={16} />EN</button>
        <button className={lang === 'hi' ? 'on' : ''} onClick={() => setLang('hi')}>हि</button>
      </div>
      <div className="seg" aria-label={t('Appearance')}>
        <button className={mode === 'system' ? 'on' : ''} onClick={() => setMode('system')} title={t('System')} aria-label={t('System')}><Monitor size={16} /></button>
        <button className={mode === 'light' ? 'on' : ''} onClick={() => setMode('light')} title={t('Light')} aria-label={t('Light')}><Sun size={16} /></button>
        <button className={mode === 'dark' ? 'on' : ''} onClick={() => setMode('dark')} title={t('Dark')} aria-label={t('Dark')}><Moon size={16} /></button>
      </div>
    </div>
  );
}
