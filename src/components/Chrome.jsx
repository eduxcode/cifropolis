import { useEffect, useMemo, useRef, useState } from 'react';
import Icon, { Logo } from './Icon.jsx';
import { modules, allLessons, challenges } from '../../content/catalog.js';
import { isDone, useProgress, useRecent } from '../lib/hooks.js';
import { stepCounts } from '../../content/stepCounts.js';
import { CREATOR } from '../config.js';
import { isModuleOpen } from '../../content/quiz.js';
import { startTour } from './Tour.jsx';
import { useContentDict, tc } from '../lib/contentLang.js';
import { useT, useLang, setLang, LANGS, LANGS_SOON } from '../lib/i18n.js';

/* ── barra de cima ─────────────────────────────────── */
export function TopBar({ section, me, theme, toggleTheme, onMenu, sideHidden }) {
  const t = useT();
  return (
    <header className="topbar">
      <button className={`icon-btn menu-btn${section === 'learn' ? ' on-learn' : ''}`} onClick={onMenu} aria-label={t('top.openCourse')} title={t('top.openCourse')} aria-pressed={section === 'learn' ? !sideHidden : undefined}>
        <Icon name="menu" />
      </button>
      <a className="brand" href="#/">
        <Logo />
        <span className="name">Cifr<mark>ópolis</mark></span>
      </a>
      <nav className="tabs" aria-label="Menu">
        <a className={`tab${section === 'learn' ? ' active' : ''}`} href="#/">
          <Icon name="book" /><span className="lbl">{t('nav.learn')}</span>
        </a>
        <a className={`tab${section === 'challenges' ? ' active' : ''}`} href="#/desafios">
          <Icon name="puzzle" /><span className="lbl">{t('nav.challenges')}</span>
        </a>
        <span className="tab soon" aria-disabled="true" title={t('nav.sandboxSoon')}>
          <Icon name="folder" /><span className="lbl">Sandbox</span><span className="soon-chip">{t('nav.soon')}</span>
        </span>
        <a className={`tab${section === 'pro' ? ' active' : ''}`} href="#/pro">
          <Icon name="star" /><span className="lbl">{me.pro ? `${t('nav.pro')} ✓` : t('nav.pro')}</span>
        </a>
      </nav>
      <div className="spacer" />
      <SearchButton me={me} />
      <LangSelect />
      <button className="icon-btn" onClick={toggleTheme} aria-label={theme === 'dark' ? t('top.themeLight') : t('top.themeDark')} title={theme === 'dark' ? t('top.themeLight') : t('top.themeDark')}>
        <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
      </button>
      <CreatorBadge />
      {me.email ? (
        <a className="btn sm ghost" href="#/conta" title={me.email}>
          <Icon name="user" size={14} /> <span className="acc-lbl">{me.pro ? 'Pro' : t('top.account')}</span>
        </a>
      ) : (
        <a className="btn sm" href="#/entrar">{t('top.login')}</a>
      )}
    </header>
  );
}

function LangSelect() {
  const lang = useLang();
  const t = useT();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    const onNav = () => setOpen(false);
    window.addEventListener('hashchange', onNav);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('hashchange', onNav);
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);
  const cur = LANGS.find((l) => l.id === lang);
  return (
    <div className="lang-pick" ref={ref}>
      <button className={`lang${open ? ' open' : ''}`} onClick={() => setOpen((o) => !o)} aria-haspopup="true" aria-expanded={open} aria-label={t('top.language')} title={t('top.language')}>
        <Icon name="globe" size={15} />
        <span>{cur.short}</span>
        <Icon name="chev" size={13} className="lang-chev" />
      </button>
      {open && (
        <div className="lang-pop" role="menu" aria-label={t('top.language')}>
          <div className="lang-pop-h">{t('top.language')}</div>
          <div className="lang-grid">
            {[...LANGS, ...LANGS_SOON].map((l) => {
              const on = l.id === lang;
              const soon = !!l.soon;
              return (
                <button
                  key={l.id}
                  role="menuitemradio"
                  aria-checked={on}
                  disabled={soon}
                  className={`lang-opt${on ? ' on' : ''}${soon ? ' soon' : ''}`}
                  onClick={() => { setLang(l.id); setOpen(false); }}
                >
                  <span className="lang-code">{on ? <Icon name="check" size={14} /> : l.short}</span>
                  <span className="lang-txt">
                    <b>{l.native}</b>
                    <small>{soon ? t('nav.soon') : l.names[lang]}</small>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

const CREATOR_URL = {
  instagram: (h) => `https://www.instagram.com/${h}/`,
  linkedin: (h) => `https://www.linkedin.com/in/${h}/`,
};
function CreatorBadge() {
  const t = useT();
  const { network, handle } = CREATOR;
  if (!handle || !CREATOR_URL[network]) return null;
  return (
    <a className="creator" href={CREATOR_URL[network](handle)} target="_blank" rel="noopener noreferrer" title={`${t('creator.by')} @${handle}`}>
      <span className="creator-ico" aria-hidden="true">
        {network === 'instagram' ? (
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" /></svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M4 9h3.6v11H4zM5.8 3.5a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2zM10 9h3.4v1.6c.5-.9 1.7-1.9 3.6-1.9 3.6 0 4.3 2.3 4.3 5.4V20h-3.6v-5.2c0-1.3 0-2.9-1.8-2.9s-2.1 1.4-2.1 2.8V20H10z" /></svg>
        )}
      </span>
      <span className="creator-txt">
        <small>{t('creator.by')}</small>
        <b>@{handle}</b>
      </span>
    </a>
  );
}

function SearchButton({ me }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen((o) => !o); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const mac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  return (
    <>
      <button className="search-btn" onClick={() => setOpen(true)} aria-label={t('search.label')} aria-haspopup="dialog" title={t('search.label')}>
        <Icon name="search" size={17} />
        <span className="search-ph">{t('search.placeholder')}</span>
        <kbd>{mac ? '⌘K' : 'Ctrl K'}</kbd>
      </button>
      {open && <SearchPalette me={me} onClose={() => setOpen(false)} />}
    </>
  );
}

function SearchPalette({ me, onClose }) {
  const t = useT();
  const d = useContentDict();
  const progress = useProgress();
  const recent = useRecent();
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('hashchange', onClose);
    return () => { document.body.style.overflow = prev; window.removeEventListener('hashchange', onClose); };
  }, [onClose]);

  const groups = useMemo(() => {
    const n = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const term = n(q.trim());
    const x = (s) => tc(d, s);
    const ok = (hay) => !term || term.split(/\s+/).every((w) => hay.includes(w));
    const lessonItem = (l) => ({
      key: l.id, href: `#/l/${l.id}`, title: x(l.title), desc: x(l.summary), color: l.module.color,
      done: isDone(progress, l.id), locked: l.pro && !me.pro, pro: l.pro,
      right: t('search.steps', { n: stepCounts[l.id] || '' }),
      hay: n(`${x(l.title)} ${x(l.summary)} ${x(l.module.title)} ${l.module.n}`),
    });
    const out = [];
    const rec = recent.map((r) => {
      const l = allLessons.find((a) => a.id === r.id);
      if (!l) return null;
      return {
        ...lessonItem(l), key: `r:${l.id}`, href: `#/l/${l.id}/${r.step + 1}`, recent: true,
        tag: `${l.module.n} · ${x(l.module.title)}`,
        desc: r.title ? t('search.continue', { n: r.step + 1, t: r.title }) : t('search.continueN', { n: r.step + 1 }),
      };
    }).filter(Boolean).filter((i) => ok(i.hay));
    if (rec.length) out.push({ key: 'recent', title: t('search.recent'), meta: String(rec.length), items: rec });
    for (const m of modules) {
      if (m.soon) continue;
      const items = m.lessons.map((l) => lessonItem({ ...l, module: m })).filter((i) => ok(i.hay));
      if (!items.length) continue;
      const doneN = m.lessons.filter((l) => isDone(progress, l.id)).length;
      out.push({ key: m.id, title: `${m.n} · ${x(m.title)}`, meta: t('search.done', { d: doneN, n: m.lessons.length }), items });
    }
    const ch = challenges.map((c) => ({
      key: `c:${c.id}`, href: `#/desafios/${c.id}`, title: x(c.title), desc: x(c.summary), icon: 'puzzle',
      done: !!progress.solved?.[c.id], locked: c.pro && !me.pro, pro: c.pro, right: '',
      hay: n(`${x(c.title)} ${x(c.summary)}`),
    })).filter((i) => ok(i.hay));
    if (ch.length) out.push({ key: 'challenges', title: t('search.challenges'), meta: String(ch.length), items: ch });
    let i = 0;
    for (const g of out) for (const it of g.items) it.i = i++;
    return out;
  }, [q, d, t, progress, recent, me.pro]);

  const flat = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  const cur = Math.min(sel, Math.max(0, flat.length - 1));

  useEffect(() => {
    listRef.current?.querySelector(`[data-i="${cur}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [cur]);

  const pick = (it) => { if (!it) return; onClose(); window.location.hash = it.href.slice(1); };
  const totalSteps = useMemo(() => Object.values(stepCounts).reduce((a, b) => a + b, 0), []);

  return (
    <div className="pal-back" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="pal" role="dialog" aria-modal="true" aria-label={t('search.label')}>
        <div className="pal-in">
          <Icon name="search" size={22} />
          <input
            ref={inputRef}
            value={q}
            placeholder={t('search.palette')}
            aria-label={t('search.label')}
            role="combobox"
            aria-expanded="true"
            aria-controls="pal-list"
            aria-activedescendant={flat[cur] ? `pal-${flat[cur].key}` : undefined}
            onChange={(e) => { setQ(e.target.value); setSel(0); }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setSel(Math.min(cur + 1, flat.length - 1)); }
              else if (e.key === 'ArrowUp') { e.preventDefault(); setSel(Math.max(cur - 1, 0)); }
              else if (e.key === 'Enter') { e.preventDefault(); pick(flat[cur]); }
              else if (e.key === 'Escape') { e.preventDefault(); onClose(); }
            }}
          />
          <button className="pal-esc" onClick={onClose} aria-label={t('search.close')}><kbd>esc</kbd></button>
        </div>
        <div className="pal-list" id="pal-list" role="listbox" ref={listRef}>
          {flat.length === 0 && <div className="pal-none">{t('search.none')}</div>}
          {groups.map((g) => (
            <section key={g.key} className="pal-group">
              <div className="pal-h"><span>{g.title}</span><small>{g.meta}</small></div>
              {g.items.map((it) => (
                <a
                  key={it.key}
                  id={`pal-${it.key}`}
                  data-i={it.i}
                  href={it.href}
                  role="option"
                  aria-selected={it.i === cur}
                  className={`pal-item${it.i === cur ? ' sel' : ''}`}
                  onMouseMove={() => it.i !== cur && setSel(it.i)}
                  onClick={(e) => { e.preventDefault(); pick(it); }}
                >
                  <span className="pal-ico" aria-hidden="true">
                    {it.icon ? <Icon name={it.icon} size={18} /> : (
                      <svg width="22" height="22" viewBox="0 0 24 24"><path d="M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" fill={it.color} stroke="var(--ink)" strokeOpacity=".35" strokeWidth="1" /></svg>
                    )}
                  </span>
                  <span className="pal-txt">
                    <span className="pal-title">
                      <b>{it.title}</b>
                      {it.tag && <small>{it.tag}</small>}
                      {it.pro && !it.recent && <span className="chip violet flat pal-pro">{it.locked && <Icon name="lock" size={10} />}Pro</span>}
                    </span>
                    <span className="pal-desc">{it.desc}</span>
                  </span>
                  <span className="pal-right">
                    {it.done && !it.recent ? <span className="pal-done" title="✓"><Icon name="check" size={13} /></span> : it.right && <small>{it.right}</small>}
                    {it.i === cur && <kbd className="pal-enter"><Icon name="enter" size={12} /></kbd>}
                  </span>
                </a>
              ))}
            </section>
          ))}
        </div>
        <div className="pal-foot">
          <span className="pal-keys">
            <kbd><Icon name="up" size={12} /></kbd><kbd><Icon name="down" size={12} /></kbd> {t('search.move')}
            <kbd><Icon name="enter" size={12} /></kbd> {t('search.open')}
            <kbd>esc</kbd> {t('search.close')}
          </span>
          <span className="pal-totals">{t('search.totals', { l: allLessons.length, s: totalSteps, c: challenges.length })}</span>
        </div>
      </div>
    </div>
  );
}

/* ── barra lateral do curso ────────────────────────── */
export function Sidebar({ currentId, currentQuiz, progress, me, open, onClose, hidden, onHide }) {
  const t = useT();
  const dict = useContentDict();
  const currentMod = allLessons.find((l) => l.id === currentId)?.module.id || currentQuiz;
  // como na referência: um módulo aberto por vez (acordeão)
  const [openMod, setOpenMod] = useState(currentMod || 'm1');
  const [progOpen, setProgOpen] = useState(false);
  const treeRef = useRef(null);
  useEffect(() => { if (currentMod) setOpenMod(currentMod); }, [currentMod]);
  const openModule = (id) => {
    setOpenMod(id);
    requestAnimationFrame(() => treeRef.current?.querySelector(`[data-mod="${id}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
  };

  const total = allLessons.length;
  const done = allLessons.filter((l) => isDone(progress, l.id)).length;

  return (
    <aside className={`sidebar${open ? ' open' : ''}${hidden ? ' hidden' : ''}`} aria-label={t('side.course')}>
      <div className="course-tree" ref={treeRef}>
        <div className="tree-head">
          <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}><Icon name="folder" fill="currentColor" stroke={0} /> {t('side.course')}</span>
          <small>{t('side.lessons', { n: total })}</small>
          <button className="icon-btn side-help" onClick={() => { onClose?.(); startTour(); }} aria-label={t('side.tour')} title={t('side.tour')}>
            <span aria-hidden="true">?</span>
          </button>
          <button className="icon-btn side-hide" onClick={() => (open ? onClose() : onHide())} aria-label={t('side.hide')} title={t('side.hide')}>
            <Icon name="left" size={15} />
          </button>
        </div>
        {modules.map((m) => {
          const isOpen = openMod === m.id;
          const mDone = m.lessons.filter((l) => isDone(progress, l.id)).length;
          const quizLocked = !isModuleOpen(modules, progress.quiz, m.id);
          const quiz = progress.quiz?.[m.id];
          return (
            <div key={m.id} data-mod={m.id} className={quizLocked ? 'mod-locked' : undefined}>
              <button
                className="mod-btn"
                aria-expanded={isOpen}
                disabled={m.soon}
                style={m.soon ? { opacity: 0.55, cursor: 'default' } : undefined}
                onClick={() => setOpenMod((o) => (o === m.id ? null : m.id))}
              >
                <Icon name="chev" size={13} className="chev" />
                <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" fill={m.color} /></svg>
                <span>{m.n}. {tc(dict, m.title)}{m.isNew && <span className="chip teal flat" style={{ marginLeft: 6, padding: '0 6px', fontSize: 10 }}>{t('side.new')}</span>}</span>
                <small className="mod-count">
                  {m.pro && !me.pro ? <span title={t('side.proLocked')}><Icon name="lock" size={11} /></span>
                    : quizLocked && <span title={t('quiz.lockedSide')}><Icon name="lock" size={11} /></span>}
                  {m.soon ? t('side.soon') : `${mDone}/${m.lessons.length}`}
                </small>
              </button>
              {isOpen && !m.soon && (
                <ul className="mod-lessons">
                  {m.lessons.map((l) => {
                    const d = isDone(progress, l.id);
                    const locked = l.pro && !me.pro;
                    return (
                      <li key={l.id}>
                        <a
                          href={`#/l/${l.id}`}
                          onClick={onClose}
                          className={`lesson-link${l.id === currentId ? ' active' : ''}${d ? ' done' : ''}`}
                          aria-current={l.id === currentId ? 'page' : undefined}
                        >
                          <Icon name={d ? 'check' : locked ? 'lock' : 'doc'} size={14} />
                          <span>{tc(dict, l.title)}</span>
                          {l.pro && <span className="chip violet flat" style={{ padding: '0 6px', fontSize: 10 }}>Pro</span>}
                        </a>
                      </li>
                    );
                  })}
                  <li>
                    <a
                      href={`#/quiz/${m.id}`}
                      onClick={onClose}
                      className={`lesson-link quiz-link${currentQuiz === m.id ? ' active' : ''}${quiz?.passed ? ' done' : ''}`}
                      aria-current={currentQuiz === m.id ? 'page' : undefined}
                    >
                      <Icon name={quiz?.passed ? 'check' : quizLocked ? 'lock' : 'flag'} size={14} />
                      <span>{t('quiz.title')}</span>
                      {!quiz?.passed && quiz?.fails > 0 && <small className="quiz-fails">{quiz.fails}×</small>}
                    </a>
                  </li>
                </ul>
              )}
            </div>
          );
        })}
      </div>
      <div className={`progress-card${progOpen ? ' open' : ''}`}>
        <button className="prog-head" onClick={() => setProgOpen((o) => !o)} aria-expanded={progOpen} aria-controls="prog-body">
          <span>{t('side.progress')}</span>
          <span className="prog-n">{done} / {total}</span>
          <Icon name="chev" size={13} className="prog-chev" />
        </button>
        {progOpen && (
          <div className="prog-body" id="prog-body">
            <div className="progress-bar" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}><span style={{ width: `${(done / total) * 100}%` }} /></div>
            <ul className="prog-mods">
              {modules.filter((m) => !m.soon).map((m, i) => {
                const mDone = m.lessons.filter((l) => isDone(progress, l.id)).length;
                const st = mDone === m.lessons.length ? 'full' : mDone > 0 ? 'part' : '';
                return (
                  <li key={m.id} style={{ animationDelay: `${i * 18}ms` }}>
                    <button onClick={() => openModule(m.id)}>
                      <span className={`prog-box ${st}`} aria-hidden="true">{st === 'full' && <Icon name="check" size={10} />}</span>
                      <span className="prog-name">{tc(dict, m.title)}</span>
                      <small>{mDone}/{m.lessons.length}</small>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </aside>
  );
}
