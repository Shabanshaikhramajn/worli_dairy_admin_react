import { X } from 'lucide-react';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { useT } from '../i18n';

export function Card({ title, actions, children, className = '' }: { title?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`card ${className}`}>
      {(title || actions) && (
        <header className="card-head">
          <h2>{title}</h2>
          <div className="row">{actions}</div>
        </header>
      )}
      {children}
    </section>
  );
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.stopPropagation()}>
        <header className="card-head">
          <h2>{title}</h2>
          <button className="btn ghost icon" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </header>
        {children}
      </div>
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

export const Badge = ({ tone = 'grey', children }: { tone?: 'green' | 'red' | 'amber' | 'grey' | 'blue'; children: ReactNode }) => (
  <span className={`badge ${tone}`}>{children}</span>
);

export const ErrorNote = ({ message }: { message: string | null }) => (message ? <p className="error">{message}</p> : null);

/** Grey shimmering placeholder blocks shown while a page loads, so the layout does not jump. */
export function Loading() {
  const { t } = useT();
  return (
    <div className="skeleton-wrap" aria-busy="true" aria-label={t('Loading…')}>
      <div className="skeleton line w40" />
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="skeleton row-sk" style={{ animationDelay: `${i * 90}ms` }} />
      ))}
    </div>
  );
}

/** Counts a number up from 0 (or from its previous value) whenever it changes. */
export function CountUp({ value, format = (n: number) => String(Math.round(n)), ms = 800 }: { value: number; format?: (n: number) => string; ms?: number }) {
  const [shown, setShown] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    const start = performance.now();
    const begin = from.current;
    let raf = 0;
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / ms);
      const eased = 1 - Math.pow(1 - k, 3);
      const v = begin + (value - begin) * eased;
      setShown(v);
      from.current = v;
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);
  return <>{format(shown)}</>;
}
