import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';

export type Lang = 'en' | 'hi';
const KEY = 'dairy-admin-lang';

/** English text is the key. A string with no Hindi entry simply stays English. */
const HI: Record<string, string> = {
  // navigation
  'Today': 'आज',
  'Demand sheet': 'माँग सूची',
  'Customers': 'ग्राहक',
  'Riders & routes': 'राइडर और रूट',
  'Products': 'उत्पाद',
  'Offers': 'ऑफ़र',
  'Complaints': 'शिकायतें',
  'Reports': 'रिपोर्ट',
  'Settings': 'सेटिंग्स',
  'Sign out': 'साइन आउट',
  'Dairy Admin': 'डेयरी एडमिन',
  // preferences
  'Language': 'भाषा',
  'Appearance': 'दिखावट',
  'System': 'सिस्टम',
  'Light': 'लाइट',
  'Dark': 'डार्क',
  'Preferences': 'पसंद',
  // login
  'Sign in': 'साइन इन करें',
  'Signing in…': 'साइन इन हो रहा है…',
  'Phone number': 'फ़ोन नंबर',
  'OTP': 'OTP',
  'Fresh milk, run properly.': 'ताज़ा दूध, सही संचालन।',
  'Track every delivery, rider and rupee from one screen.': 'हर डिलीवरी, राइडर और रुपये का हिसाब एक ही स्क्रीन पर।',
  'Sign in with the admin phone number. The OTP is a fixed mock value.': 'एडमिन फ़ोन नंबर से साइन इन करें। OTP एक तय डेमो मान है।',
  'Demo admin: 9999999999 · OTP 123456': 'डेमो एडमिन: 9999999999 · OTP 123456',
  'This phone number is not an admin account.': 'यह फ़ोन नंबर एडमिन खाता नहीं है।',
  // dashboard
  'Delivered so far': 'अब तक डिलीवर',
  'Delivered': 'डिलीवर हुआ',
  'Pending': 'बाकी',
  'Not delivered': 'डिलीवर नहीं हुआ',
  'Open complaints': 'खुली शिकायतें',
  'Route': 'रूट',
  'Progress': 'प्रगति',
  'Synced late': 'देर से सिंक',
  'Routes — updates every 5 seconds': 'रूट — हर 5 सेकंड में अपडेट',
  'Rider leaderboard — routes finished 15+ minutes before the lockout': 'राइडर लीडरबोर्ड — लॉकआउट से 15+ मिनट पहले पूरे हुए रूट',
  'Rider': 'राइडर',
  'Streak': 'स्ट्रीक',
  'Early days (last 14)': 'समय से पहले दिन (पिछले 14)',
  'No deliveries scheduled for today.': 'आज कोई डिलीवरी निर्धारित नहीं है।',
  'Assign routes': 'रूट सौंपें',
  'Review': 'देखें',
  'Loading…': 'लोड हो रहा है…',
  'Close': 'बंद करें',
  'Demo clock is on': 'डेमो घड़ी चालू है',
  'stops delivered before the 7:00 AM lockout': 'स्टॉप सुबह 7:00 के लॉकआउट से पहले डिलीवर हुए',
};

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (en: string, vars?: Record<string, string | number>) => string };
const LangCtx = createContext<Ctx>({ lang: 'en', setLang: () => {}, t: (s) => s });
export const useT = () => useContext(LangCtx);

const read = (): Lang => {
  try {
    return localStorage.getItem(KEY) === 'hi' ? 'hi' : 'en';
  } catch {
    return 'en';
  }
};

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(read);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  const setLang = (l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem(KEY, l);
    } catch {
      /* not remembered */
    }
  };
  const t: Ctx['t'] = (en, vars) => {
    let s = lang === 'hi' ? (HI[en] ?? en) : en;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
    return s;
  };
  return <LangCtx.Provider value={{ lang, setLang, t }}>{children}</LangCtx.Provider>;
}
