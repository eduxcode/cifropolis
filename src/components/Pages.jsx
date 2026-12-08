import { useEffect, useState } from 'react';
import Icon from './Icon.jsx';
import Text from '../lib/Text.jsx';
import { challenges, allLessons } from '../../content/catalog.js';
import { freeChallenges } from '../../content/free/index.js';
import { FreqWidget, PowWidget } from '../widgets/Widgets.jsx';
import { caesar, sha256, vigenere, clean, modpow } from '../widgets/crypto.js';
import { markSolved, useProgress, isDone } from '../lib/hooks.js';
import { CHECKOUT_URL, PRICE_FIRST } from '../config.js';
import { useT, useLang, locale } from '../lib/i18n.js';
import { useContentDict, tc, localizeMeta, localizeChallenge } from '../lib/contentLang.js';

/* ── lista de desafios ─────────────────────────────── */
export function ChallengesPage({ me }) {
  const t = useT();
  const d = useContentDict();
  const progress = useProgress();
  return (
    <main className="page">
      <h1>{t('ch.title')}</h1>
      <p className="lead">{t('ch.lead')}</p>
      <div className="grid-cards">
        {challenges.map((c) => {
          const solved = progress.solved[c.id];
          const locked = c.pro && !me.pro;
          return (
            <a key={c.id} className="card ch-card" href={`#/desafios/${c.id}`}>
              <div className="ch-meta">
                <span className="chip lime flat">{t(`level.${c.level}`)}</span>
                {!c.pro && <span className="chip sky flat">{t('ch.free')}</span>}
                <span className="chip amber flat"><Icon name="clock" size={12} /> {c.minutes} min</span>
                {c.pro && <span className="chip violet flat"><Icon name={locked ? 'lock' : 'star'} size={12} /> Pro</span>}
                {solved && <span className="chip teal flat"><Icon name="check" size={12} /> {t('ch.solved')}</span>}
              </div>
              <h3>{tc(d, c.title)}</h3>
              <p>{tc(d, c.summary)}</p>
              <span style={{ fontWeight: 700, display: 'flex', gap: 6, alignItems: 'center' }}>
                {locked ? t('ch.seePro') : solved ? t('ch.again') : t('ch.start')} <Icon name="right" size={14} />
              </span>
            </a>
          );
        })}
      </div>
    </main>
  );
}

/* ── um desafio ────────────────────────────────────── */
export function ChallengePage({ id, me }) {
  const t = useT();
  const lang = useLang();
  const d = useContentDict();
  const meta = localizeMeta(challenges.find((c) => c.id === id), d);
  const [proData, setProData] = useState(null);
  const [err, setErr] = useState(null);
  const free = freeChallenges[id];
  const data = free ? localizeChallenge(free, d) : proData;

  useEffect(() => {
    if (!meta?.pro || !me.pro) return;
    let live = true;
    setProData(null);
    fetch(`/api/content?kind=challenge&id=${encodeURIComponent(id)}${lang === 'en' ? '&lang=en' : ''}`, { credentials: 'same-origin' })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((j) => live && setProData(j))
      .catch(() => live && setErr('load'));
    return () => { live = false; };
  }, [id, meta?.pro, me.pro, lang]);

  if (!meta) return <main className="page"><h1>{t('ch.notFound')}</h1><a className="btn" href="#/desafios">{t('ch.back')}</a></main>;

  if (meta.pro && !me.pro) {
    return (
      <main className="page">
        <a href="#/desafios" className="btn sm ghost"><Icon name="left" size={13} /> {t('ch.title')}</a>
        <div className="card locked" style={{ marginTop: 16 }}>
          <span className="chip violet"><Icon name="lock" size={13} /> {t('lock.challengePro')}</span>
          <h1 style={{ margin: 0 }}>{meta.title}</h1>
          <p style={{ margin: 0, color: 'var(--ink-2)' }}>{meta.summary}</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <a className="btn primary" href={CHECKOUT_URL} target="_blank" rel="noopener noreferrer"><Icon name="star" size={15} /> {t('lock.subscribe', { price: t('pro.perMonth') })}</a>
            {!me.email && <a className="btn ghost" href="#/entrar">{t('lock.already')}</a>}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="page">
      <a href="#/desafios" className="btn sm ghost"><Icon name="left" size={13} /> {t('ch.title')}</a>
      <div style={{ display: 'flex', gap: 8, margin: '16px 0 6px', flexWrap: 'wrap' }}>
        <span className="chip lime flat">{t(`level.${meta.level}`)}</span>
        {meta.pro && <span className="chip violet flat">Pro</span>}
      </div>
      <h1>{meta.title}</h1>
      {err && <div className="msg err">{t('ch.loadErr')}</div>}
      {!data && !err && <p className="lead">{t('lesson.loading')}</p>}
      {data && (
        <div style={{ display: 'grid', gap: 16 }}>
          <div className="card" style={{ padding: 18 }}>
            {data.story.map((p, i) => <p key={i} style={{ margin: '0 0 10px' }}><Text>{p}</Text></p>)}
            {meta.lesson && (
              <small style={{ color: 'var(--muted)' }}>
                {t('ch.base')} <a href={`#/l/${meta.lesson}`}>{tc(d, allLessons.find((l) => l.id === meta.lesson)?.title)}</a>
              </small>
            )}
          </div>
          <ChallengeTool data={data} />
          <AnswerBox data={data} />
        </div>
      )}
    </main>
  );
}

function ChallengeTool({ data }) {
  if (data.type === 'caesar') return <FreqWidget cipher={caesar(data.plain, data.shift)} />;
  if (data.type === 'pin') return <PinBrute target={data.target} />;
  if (data.type === 'vigenere') return <VigenereTool cipher={data.cipher} />;
  if (data.type === 'hashcheck') return <HashCheck files={data.files} />;
  if (data.type === 'puzzle') {
    return (
      <>
        {data.artifacts?.length > 0 && <Artifacts items={data.artifacts} />}
        {data.tool?.kind === 'rsa' && <RsaTool {...data.tool} />}
        {data.tool?.kind === 'luhn' && <LuhnTool />}
        {data.tool?.kind === 'dict' && <DictTool {...data.tool} />}
        {data.tool?.kind === 'pow' && <PowWidget data={data.tool.data} zeros={data.tool.zeros} />}
      </>
    );
  }
  return null;
}

/* Pistas do desafio: relatórios, logs, certificados, boletos… */
function Artifacts({ items }) {
  const t = useT();
  return (
    <div className="widget">
      <h3>{t('ch.clues')}</h3>
      {items.map((a, i) => (
        <div key={i} className="card" style={{ padding: 12, display: 'grid', gap: 6 }}>
          <b>{a.title}</b>
          {a.body && <pre className="mono-out" style={{ margin: 0, whiteSpace: 'pre-wrap', fontWeight: 500, letterSpacing: 0 }}>{a.body}</pre>}
          {a.note && <small style={{ color: 'var(--muted)' }}><Text>{a.note}</Text></small>}
        </div>
      ))}
    </div>
  );
}

function RsaTool({ n, e, ciphertexts }) {
  const t = useT();
  const [d, setD] = useState('');
  const dn = Number(d);
  const ok = Number.isInteger(dn) && dn > 0 && dn < 1e7;
  const ms = ok ? ciphertexts.map((c) => modpow(c, dn, n)) : [];
  return (
    <div className="widget">
      <h3>{t('tool.rsa')}</h3>
      <div className="row">
        <div className="field"><label>{t('tool.pub')}</label><div className="mono-out">n = {n}, e = {e}</div></div>
        <div className="field">
          <label htmlFor="rsa-d">{t('tool.priv')}</label>
          <input id="rsa-d" className="input" inputMode="numeric" value={d} maxLength={7} onChange={(ev) => setD(ev.target.value.replace(/\D/g, ''))} placeholder="d = ?" />
        </div>
      </div>
      <div className="field"><label>{t('tool.cipher')}</label><div className="mono-out">{ciphertexts.join(' · ')}</div></div>
      {ok && (
        <>
          <div className="field"><label>cᵈ mod n</label><div className="mono-out">{ms.join(' · ')}</div></div>
          <div className="field">
            <label>{t('tool.ascii')}</label>
            <div className="mono-out">{ms.map((m) => (m >= 32 && m < 127 ? String.fromCharCode(m) : '·')).join('')}</div>
          </div>
        </>
      )}
    </div>
  );
}

function LuhnTool() {
  const t = useT();
  const [num, setNum] = useState('');
  const digits = num.replace(/\D/g, '').split('').map(Number);
  const rows = digits.slice().reverse().map((v, i) => {
    const dbl = i % 2 === 1;
    const out = dbl ? (v * 2 > 9 ? v * 2 - 9 : v * 2) : v;
    return { v, dbl, out };
  }).reverse();
  const sum = rows.reduce((a, r) => a + r.out, 0);
  return (
    <div className="widget">
      <h3>{t('tool.luhn')}</h3>
      <div className="field">
        <label htmlFor="luhn-n">{t('tool.card')}</label>
        <input id="luhn-n" className="input" inputMode="numeric" value={num} maxLength={23} onChange={(e) => setNum(e.target.value)} placeholder={t('tool.paste')} />
      </div>
      {digits.length > 0 && (
        <>
          <div className="mono-out" style={{ letterSpacing: 0 }}>
            {rows.map((r, i) => (
              <span key={i} title={r.dbl ? `${r.v} × 2` : undefined} style={{ display: 'inline-block', minWidth: 18, textAlign: 'center', fontWeight: r.dbl ? 800 : 500, textDecoration: r.dbl ? 'underline' : 'none' }}>{r.out}</span>
            ))}
          </div>
          <p style={{ margin: 0, fontSize: 13 }}>
            {t('tool.luhnHow')} <b>{sum}</b>.
          </p>
          <div className={`mono-out ${sum % 10 === 0 ? 'good' : 'bad'}`}>{sum % 10 === 0 ? t('tool.luhnOk') : t('tool.luhnBad')}</div>
        </>
      )}
    </div>
  );
}

function DictTool({ target, words, note }) {
  const t = useT();
  const [run, setRun] = useState({ s: 'idle', i: 0, found: null });
  const start = async () => {
    setRun({ s: 'run', i: 0, found: null });
    for (let i = 0; i < words.length; i++) {
      setRun({ s: 'run', i: i + 1, found: null });
      await new Promise((r) => setTimeout(r, 90));
      if ((await sha256(words[i])) === target) { setRun({ s: 'done', i: i + 1, found: words[i] }); return; }
    }
    setRun({ s: 'done', i: words.length, found: null });
  };
  return (
    <div className="widget">
      <h3>{t('tool.dict')}</h3>
      <div className="field"><label>{t('tool.hashGot')}</label><div className="mono-out">{target}</div></div>
      {note && <small style={{ color: 'var(--muted)' }}><Text>{note}</Text></small>}
      <div className="field">
        <label>{t('tool.list', { n: words.length })}</label>
        <div className="mono-out" style={{ letterSpacing: 0, fontWeight: 500 }}>
          {words.map((w, i) => (
            <span key={w} style={{ marginRight: 10, opacity: run.i > i ? 1 : 0.45, fontWeight: run.found === w ? 800 : 500 }}>{w}</span>
          ))}
        </div>
      </div>
      <div className="row">
        <button className="btn primary" onClick={start} disabled={run.s === 'run'}>
          <Icon name="play" size={14} /> {run.s === 'run' ? t('tool.testing', { i: run.i, n: words.length }) : t('tool.testList')}
        </button>
      </div>
      {run.s === 'done' && <div className={`mono-out ${run.found ? 'good' : 'bad'}`}>{run.found ? t('tool.hitAt', { i: run.i }) : t('tool.noHit')}</div>}
    </div>
  );
}

function AnswerBox({ data }) {
  const t = useT();
  const progress = useProgress();
  const [answer, setAnswer] = useState('');
  const [state, setState] = useState(progress.solved[data.id] ? 'ok' : null);
  const check = async (e) => {
    e.preventDefault();
    const norm = clean(answer.trim()).replace(/\s+/g, ' ');
    const ok = (await sha256(norm)) === data.answerHash;
    setState(ok ? 'ok' : 'bad');
    if (ok) markSolved(data.id);
  };
  return (
    <form className="widget" onSubmit={check}>
      <h3>{data.question}</h3>
      <div className="row">
        <input className="input" style={{ flex: 1, minWidth: 180 }} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder={t('ch.answer')} aria-label={t('ch.answerLabel')} maxLength={60} />
        <button className="btn primary" type="submit">{t('ch.check')}</button>
      </div>
      {state === 'bad' && <div className="mono-out bad">{t('ch.wrong')}</div>}
      {state === 'ok' && (
        <div className="mono-out good" style={{ fontWeight: 500, letterSpacing: 0 }}>
          <b>{t('ch.right')}</b> {data.explain}
        </div>
      )}
    </form>
  );
}

function PinBrute({ target }) {
  const t = useT();
  const lang = useLang();
  const [run, setRun] = useState({ state: 'idle', tried: 0, found: null, ms: 0 });
  const start = async () => {
    setRun({ state: 'running', tried: 0, found: null, ms: 0 });
    const t0 = performance.now();
    for (let i = 0; i < 10000; i++) {
      const pin = String(i).padStart(4, '0');
      if ((await sha256(pin)) === target) {
        setRun({ state: 'done', tried: i + 1, found: pin, ms: performance.now() - t0 });
        return;
      }
      if (i % 250 === 0) setRun((r) => ({ ...r, tried: i }));
    }
    setRun({ state: 'done', tried: 10000, found: null, ms: performance.now() - t0 });
  };
  return (
    <div className="widget">
      <h3>{t('tool.pin')}</h3>
      <div className="field"><label>{t('tool.leaked')}</label><div className="mono-out">{target}</div></div>
      <div className="row">
        <button className="btn primary" onClick={start} disabled={run.state === 'running'}>
          <Icon name="play" size={14} /> {run.state === 'running' ? t('tool.testingShort') : t('tool.testAll')}
        </button>
        <span style={{ color: 'var(--muted)' }}>{t('tool.tries', { n: run.tried.toLocaleString(locale(lang)) })}</span>
      </div>
      <div className="progress-bar" style={{ height: 8 }}><span style={{ width: `${run.tried / 100}%` }} /></div>
      {run.state === 'done' && (
        <div className={`mono-out ${run.found ? 'good' : 'bad'}`}>
          {run.found ? t('tool.pinFound', { pin: run.found, ms: Math.round(run.ms) }) : t('tool.notFound')}
        </div>
      )}
    </div>
  );
}

function VigenereTool({ cipher }) {
  const t = useT();
  const [key, setKey] = useState('');
  return (
    <div className="widget">
      <h3>{t('tool.vig')}</h3>
      <div className="field"><label>{t('tool.cipherText')}</label><div className="mono-out">{cipher}</div></div>
      <div className="field">
        <label htmlFor="vg-k">{t('tool.keyword')}</label>
        <input id="vg-k" className="input" value={key} maxLength={12} onChange={(e) => setKey(e.target.value)} placeholder={t('tool.tryFruit')} />
      </div>
      <div className="field"><label>{t('tool.result')}</label><div className="mono-out">{vigenere(cipher, key, true)}</div></div>
    </div>
  );
}

function HashCheck({ files }) {
  const t = useT();
  const [hashes, setHashes] = useState({});
  return (
    <div className="widget">
      <h3>{t('tool.hashes')}</h3>
      {files.map((f, i) => (
        <div key={f.name} className="card" style={{ padding: 12, display: 'grid', gap: 8 }}>
          <b>{i + 1}. {f.name}</b>
          <pre className="mono-out" style={{ margin: 0, whiteSpace: 'pre-wrap', fontWeight: 500 }}>{f.content}</pre>
          <div style={{ fontSize: 12 }}><span style={{ color: 'var(--muted)' }}>{t('tool.official')}</span> {f.official}</div>
          <div className="row">
            <button className="btn sm" onClick={async () => { const x = await sha256(f.content); setHashes((h) => ({ ...h, [f.name]: x })); }}>
              {t('tool.calc')}
            </button>
          </div>
          {hashes[f.name] && <div style={{ fontSize: 12 }}><span style={{ color: 'var(--muted)' }}>{t('tool.downloaded')}</span> {hashes[f.name]}</div>}
        </div>
      ))}
    </div>
  );
}

/* ── planos ────────────────────────────────────────── */
export function ProPage({ me }) {
  const t = useT();
  const price = t('pro.perMonth');
  const free = ['pro.f1', 'pro.f2', 'pro.f3', 'pro.f4'].map((k) => t(k));
  const pro = ['pro.p1', 'pro.p2', 'pro.p3', 'pro.p4', 'pro.p5'].map((k) => t(k));
  return (
    <main className="page">
      <h1>{t('pro.h1')}</h1>
      <p className="lead">{t('pro.lead')}</p>
      <div className="plans">
        <div className="card plan">
          <h2 style={{ margin: 0 }}>{t('pro.free')}</h2>
          <div className="price">{t('pro.zero')}</div>
          <ul>{free.map((x) => <li key={x}><Icon name="check" size={15} stroke={2.5} />{x}</li>)}</ul>
          <a className="btn block" href="#/">{t('pro.startNow')}</a>
        </div>
        <div className="card plan pro">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <h2 style={{ margin: 0 }}>Pro</h2>
            <span className="chip violet">{t('pro.popular')}</span>
          </div>
          <div className="price">{price} <small>{t('pro.priceNote', { first: PRICE_FIRST })}</small></div>
          <ul>{pro.map((x) => <li key={x}><Icon name="check" size={15} stroke={2.5} />{x}</li>)}</ul>
          {me.pro ? (
            <div className="msg ok">{t('pro.youArePro')}</div>
          ) : (
            <a className="btn primary block" href={CHECKOUT_URL} target="_blank" rel="noopener noreferrer"><Icon name="star" size={15} /> {t('pro.subscribe', { price: PRICE_FIRST })}</a>
          )}
          <small style={{ color: 'var(--muted)' }}>{t('pro.kiwify')}</small>
        </div>
      </div>
      <div className="faq">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <details key={i} className="card"><summary>{t(`faq.q${i}`)}</summary><p>{t(`faq.a${i}`, { first: PRICE_FIRST, price })}</p></details>
        ))}
      </div>
    </main>
  );
}

/* ── login por link mágico ─────────────────────────── */
export function LoginPage({ query }) {
  const t = useT();
  const [email, setEmail] = useState('');
  const [state, setState] = useState({ s: 'idle' });
  const erro = query.get('erro');
  const submit = async (e) => {
    e.preventDefault();
    setState({ s: 'sending' });
    try {
      const r = await fetch('/api/auth/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ email }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) return setState({ s: 'err', msg: j.error || t('login.fail') });
      setState({ s: 'sent', devLink: j.devLink });
    } catch {
      setState({ s: 'err', msg: t('login.offline') });
    }
  };
  return (
    <main className="page">
      <form className="card auth-box" onSubmit={submit}>
        <h1 style={{ fontSize: 24, margin: 0 }}>{t('login.h1')}</h1>
        <p style={{ margin: 0, color: 'var(--muted)' }}>{t('login.lead')}</p>
        {erro && <div className="msg err">{erro === 'expirado' ? t('login.expired') : t('login.invalid')}</div>}
        <div className="field">
          <label htmlFor="em">{t('login.email')}</label>
          <input id="em" className="input" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t('login.ph')} />
        </div>
        <button className="btn primary" disabled={state.s === 'sending'}>{state.s === 'sending' ? t('login.sending') : t('login.send')}</button>
        {state.s === 'sent' && (
          <div className="msg ok">
            {t('login.sent')}
            {state.devLink && <><br /><br /><b>{t('login.dev')}</b> <a href={state.devLink}>{t('login.devLink')}</a></>}
          </div>
        )}
        {state.s === 'err' && <div className="msg err">{state.msg}</div>}
      </form>
    </main>
  );
}

export function AccountPage({ me, refresh, query }) {
  const t = useT();
  const lang = useLang();
  const progress = useProgress();
  const done = allLessons.filter((l) => isDone(progress, l.id)).length;
  const solved = Object.keys(progress.solved).length;
  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
    await refresh();
    window.location.hash = '/';
  };
  useEffect(() => { if (query.get('ok')) refresh(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <main className="page">
      <h1>{t('acc.h1')}</h1>
      {query.get('ok') && me.email && <div className="msg ok" style={{ marginBottom: 16 }}>{t('acc.welcome')}</div>}
      <div className="grid-cards">
        <div className="card ch-card">
          <h3>{t('acc.access')}</h3>
          {me.email ? (
            <>
              <p>{me.email}</p>
              <span className={`chip ${me.pro ? 'violet' : 'lime'}`} style={{ alignSelf: 'flex-start' }}>{me.pro ? 'Pro' : t('acc.free')}</span>
              {me.pro && me.proUntil && (
                <small style={{ color: 'var(--muted)' }}>
                  {t('acc.until', { date: new Date(me.proUntil).toLocaleDateString(locale(lang)) })}
                </small>
              )}
              {!me.pro && <a className="btn primary sm" href="#/pro">{t('acc.knowPro')}</a>}
              <button className="btn sm ghost" onClick={logout}>{t('acc.logout')}</button>
            </>
          ) : (
            <>
              <p>{t('acc.anon')}</p>
              <a className="btn sm" href="#/entrar">{t('top.login')}</a>
            </>
          )}
        </div>
        <div className="card ch-card">
          <h3>{t('acc.progress')}</h3>
          <p>{t('acc.done', { d: done, n: allLessons.length, s: solved })}</p>
          <div className="progress-bar"><span style={{ width: `${(done / allLessons.length) * 100}%` }} /></div>
        </div>
      </div>
    </main>
  );
}
