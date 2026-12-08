// Botão flutuante + formulário de feedback. Só aparece quando o período está aberto (GET /api/feedback).
import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import { useT, useLang } from '../lib/i18n.js';

const TOPICS = ['content', 'anim', 'challenges', 'price', 'bug', 'idea', 'other'];
const SENT_KEY = 'cm:fb-sent';
const NUDGE_KEY = 'cm:fb-nudge';

const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* sem storage */ } },
};

export default function Feedback({ me }) {
  const t = useT();
  const lang = useLang();
  const [win, setWin] = useState(null);
  const [open, setOpen] = useState(false);
  const [nudge, setNudge] = useState(false);

  useEffect(() => {
    let live = true;
    fetch('/api/feedback', { credentials: 'same-origin' })
      .then((r) => (r.ok ? r.json() : { open: false }))
      .then((w) => {
        if (!live || !w.open) return;
        const id = w.until || 'open';
        if (store.get(SENT_KEY) === id) return; // já respondeu neste período
        setWin({ ...w, id });
        // um convite discreto, uma vez por período, depois de alguns segundos de uso
        if (store.get(NUDGE_KEY) !== id) setTimeout(() => live && setNudge(true), 25000);
      })
      .catch(() => {});
    return () => { live = false; };
  }, []);

  if (!win) return null;
  const dismissNudge = () => { setNudge(false); store.set(NUDGE_KEY, win.id); };

  return (
    <>
      {!open && (
        <div className="fb-dock">
          {nudge && (
            <div className="fb-nudge card" role="status">
              <b>{t('fb.title')}</b>
              <span>{t('fb.lead')}</span>
              <div className="row">
                <button className="btn sm primary" onClick={() => { dismissNudge(); setOpen(true); }}>{t('fb.button')}</button>
                <button className="btn sm ghost" onClick={dismissNudge}>{t('fb.later')}</button>
              </div>
            </div>
          )}
          <button className="btn fb-btn" onClick={() => { dismissNudge(); setOpen(true); }}>
            <Icon name="chat" size={15} /> <span>{t('fb.button')}</span>
          </button>
        </div>
      )}
      {open && <FeedbackForm me={me} lang={lang} onClose={() => setOpen(false)} onSent={() => store.set(SENT_KEY, win.id)} />}
    </>
  );
}

function FeedbackForm({ me, lang, onClose, onSent }) {
  const t = useT();
  const [f, setF] = useState({ rating: 0, topic: 'content', liked: '', improve: '', email: '' });
  const [state, setState] = useState('idle');
  const first = useRef(null);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e?.target ? e.target.value : e }));

  useEffect(() => {
    first.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const submit = async (e) => {
    e.preventDefault();
    if (!f.rating && f.liked.trim().length < 3 && f.improve.trim().length < 3) return setState('empty');
    setState('sending');
    try {
      const r = await fetch('/api/feedback', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...f, page: window.location.hash.slice(0, 200), lang }),
      });
      if (!r.ok) throw new Error(String(r.status));
      setState('sent');
      onSent();
    } catch {
      setState('err');
    }
  };

  return (
    <div className="fb-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <form className="card fb-box" onSubmit={submit} role="dialog" aria-modal="true" aria-labelledby="fb-title">
        <div className="fb-head">
          <h2 id="fb-title">{t('fb.title')}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={t('fb.close')}><Icon name="x" size={16} /></button>
        </div>
        {state === 'sent' ? (
          <>
            <div className="msg ok">{t('fb.thanks')}</div>
            <button type="button" className="btn" onClick={onClose}>{t('fb.close')}</button>
          </>
        ) : (
          <>
            <p className="fb-lead">{t('fb.lead')}</p>
            <fieldset className="field">
              <legend>{t('fb.rating')}</legend>
              <div className="stars" role="radiogroup" aria-label={t('fb.rating')}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" ref={n === 1 ? first : undefined} role="radio" aria-checked={f.rating === n} aria-label={`${n}/5`}
                    className={`star${f.rating >= n ? ' on' : ''}`} onClick={() => set('rating')(n)}>
                    <Icon name="star" size={22} fill={f.rating >= n ? 'currentColor' : 'none'} />
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset className="field">
              <legend>{t('fb.topic')}</legend>
              <div className="fb-topics">
                {TOPICS.map((k) => (
                  <button key={k} type="button" className={`chip flat${f.topic === k ? ' lime' : ''}`} aria-pressed={f.topic === k} onClick={() => set('topic')(k)}>
                    {t(`fb.t.${k}`)}
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="field">
              <label htmlFor="fb-like">{t('fb.like')}</label>
              <textarea id="fb-like" className="input" rows={2} maxLength={2000} value={f.liked} onChange={set('liked')} />
            </div>
            <div className="field">
              <label htmlFor="fb-imp">{t('fb.improve')}</label>
              <textarea id="fb-imp" className="input" rows={3} maxLength={2000} value={f.improve} onChange={set('improve')} />
            </div>
            {!me.email && (
              <div className="field">
                <label htmlFor="fb-em">{t('fb.email')}</label>
                <input id="fb-em" className="input" type="email" maxLength={254} value={f.email} onChange={set('email')} placeholder={t('login.ph')} />
              </div>
            )}
            {state === 'empty' && <div className="msg err">{t('fb.minChars')}</div>}
            {state === 'err' && <div className="msg err">{t('fb.err')}</div>}
            <button className="btn primary" disabled={state === 'sending'}>{state === 'sending' ? t('fb.sending') : t('fb.send')}</button>
          </>
        )}
      </form>
    </div>
  );
}
