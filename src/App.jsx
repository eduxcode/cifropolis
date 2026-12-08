import { useEffect, useState } from 'react';
import { TopBar, Sidebar } from './components/Chrome.jsx';
import { LessonView, LockedLesson } from './components/LessonView.jsx';
import { ChallengesPage, ChallengePage, ProPage, LoginPage, AccountPage } from './components/Pages.jsx';
import { useRoute, useMe, useTheme, useProgress } from './lib/hooks.js';
import { lessonById, allLessons } from '../content/catalog.js';
import { freeLessons } from '../content/free/index.js';
import { SITE_NAME } from './config.js';
import { useT, useLang } from './lib/i18n.js';
import { useContentDict, localizeMeta, localizeLesson } from './lib/contentLang.js';
import { useMemo } from 'react';
import Feedback from './components/Feedback.jsx';
import Tour from './components/Tour.jsx';
import QuizPage, { ModuleLocked } from './components/Quiz.jsx';
import { isModuleOpen } from '../content/quiz.js';
import { modules } from '../content/catalog.js';

const proCache = {};

function usePremiumLesson(id, enabled) {
  const lang = useLang();
  const key = `${lang}:${id}`;
  const [state, setState] = useState({ lesson: proCache[key] || null, error: null });
  useEffect(() => {
    if (!enabled || proCache[key]) { setState({ lesson: proCache[key] || null, error: null }); return; }
    let live = true;
    setState({ lesson: null, error: null });
    fetch(`/api/content?kind=lesson&id=${encodeURIComponent(id)}${lang === 'en' ? '&lang=en' : ''}`, { credentials: 'same-origin' })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((j) => { proCache[key] = j; if (live) setState({ lesson: j, error: null }); })
      .catch(() => live && setState({ lesson: null, error: 'load' }));
    return () => { live = false; };
  }, [key, enabled]);
  return state;
}

function Learn({ id, step, me, progress, menuOpen, closeMenu, sideHidden, hideSide }) {
  const t = useT();
  const d = useContentDict();
  const meta = localizeMeta(lessonById[id] || allLessons[0], d);
  const freePt = freeLessons[meta.id];
  const free = useMemo(() => freePt && localizeLesson(freePt, d), [freePt, d]);
  const lockedByQuiz = !isModuleOpen(modules, progress.quiz, meta.module.id);
  const rawModule = modules.find((m) => m.id === meta.module.id);
  const pro = usePremiumLesson(meta.id, !!meta.pro && me.pro && !lockedByQuiz);

  useEffect(() => { document.title = `${meta.title} · ${SITE_NAME}`; }, [meta.title]);

  let body;
  if (lockedByQuiz && (!meta.pro || me.pro)) body = <ModuleLocked module={rawModule} />;
  else if (free) body = <LessonView meta={meta} lesson={free} step={step} />;
  else if (meta.pro && me.loading) body = <section className="lesson-main"><div className="card lesson-head">{t('lesson.loading')}</div></section>;
  else if (meta.pro && !me.pro) body = <LockedLesson meta={meta} me={me} />;
  else if (pro.lesson) body = <LessonView meta={meta} lesson={pro.lesson} step={step} />;
  else body = <section className="lesson-main"><div className="card lesson-head">{pro.error ? t('lesson.loadErr') : t('lesson.loadingPro')}</div></section>;

  return (
    <div className={`learn${sideHidden ? ' side-hidden' : ''}`}>
      <Sidebar currentId={meta.id} progress={progress} me={me} open={menuOpen} onClose={closeMenu} hidden={sideHidden} onHide={hideSide} />
      {body}
    </div>
  );
}

export default function App() {
  const { parts, query } = useRoute();
  const [me, refresh] = useMe();
  const [theme, toggleTheme] = useTheme();
  const progress = useProgress();
  const [menuOpen, setMenuOpen] = useState(false);
  const [sideHidden, setSideHidden] = useState(() => { try { return localStorage.getItem('cm:side') === 'hidden'; } catch { return false; } });
  const setHidden = (v) => { setSideHidden(v); try { localStorage.setItem('cm:side', v ? 'hidden' : 'shown'); } catch { /* sem storage */ } };
  const isDrawer = () => window.matchMedia('(max-width: 860px)').matches;
  const onMenu = () => { if (isDrawer()) setMenuOpen((o) => !o); else setHidden(!sideHidden); };

  useEffect(() => { setMenuOpen(false); window.scrollTo?.(0, 0); }, [parts[0], parts[1]]);

  const [head, a, b] = parts;
  let section = 'learn';
  let page;
  if (head === 'desafios') {
    section = 'challenges';
    page = a ? <ChallengePage id={a} me={me} /> : <ChallengesPage me={me} />;
  } else if (head === 'pro') {
    section = 'pro';
    page = <ProPage me={me} />;
  } else if (head === 'quiz') {
    page = (
      <div className={`learn${sideHidden ? ' side-hidden' : ''}`}>
        <Sidebar currentId={null} currentQuiz={a} progress={progress} me={me} open={menuOpen} onClose={() => setMenuOpen(false)} hidden={sideHidden} onHide={() => setHidden(true)} />
        <QuizPage moduleId={a} me={me} progress={progress} />
      </div>
    );
  } else if (head === 'entrar') {
    section = null;
    page = <LoginPage query={query} />;
  } else if (head === 'conta') {
    section = null;
    page = <AccountPage me={me} refresh={refresh} query={query} />;
  } else {
    const id = head === 'l' ? a : allLessons[0].id;
    const step = Math.max(0, (parseInt(b, 10) || 1) - 1);
    page = <Learn id={id} step={step} me={me} progress={progress} menuOpen={menuOpen} closeMenu={() => setMenuOpen(false)} sideHidden={sideHidden} hideSide={() => setHidden(true)} />;
  }

  useEffect(() => {
    if (section !== 'learn') document.title = SITE_NAME;
  }, [section]);

  return (
    <div className="app">
      <TopBar section={section} me={me} theme={theme} toggleTheme={toggleTheme} onMenu={onMenu} sideHidden={sideHidden} />
      <div onClick={(e) => { if (menuOpen && !e.target.closest('.sidebar')) setMenuOpen(false); }}>
        {page}
      </div>
      <Feedback me={me} section={section} />
      <Tour enabled={!head || head === 'l'} />
    </div>
  );
}
