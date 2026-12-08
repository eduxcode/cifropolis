import { useEffect, useMemo, useState } from 'react';
import Icon from './Icon.jsx';
import { modules } from '../../content/catalog.js';
import { freeQuizzes } from '../../content/free/quizzes.js';
import { localizeQuiz, isModuleOpen } from '../../content/quiz.js';
import { recordQuiz } from '../lib/hooks.js';
import { useT, useLang } from '../lib/i18n.js';
import { useContentDict, tc } from '../lib/contentLang.js';

const REVIEW_AFTER = 3;
const openModules = () => modules.filter((m) => !m.soon);

/** Perguntas do quiz no idioma atual: grátis vêm do bundle; Pro, da API (só para assinantes). */
function useQuiz(moduleId, isPro, enabled) {
  const lang = useLang();
  const [state, setState] = useState({ questions: null, error: false });
  useEffect(() => {
    if (!isPro) { setState({ questions: localizeQuiz(freeQuizzes[moduleId] || [], lang), error: false }); return undefined; }
    if (!enabled) { setState({ questions: null, error: false }); return undefined; }
    let live = true;
    setState({ questions: null, error: false });
    fetch(`/api/content?kind=quiz&id=${encodeURIComponent(moduleId)}${lang === 'en' ? '&lang=en' : ''}`, { credentials: 'same-origin' })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((q) => live && setState({ questions: q, error: false }))
      .catch(() => live && setState({ questions: null, error: true }));
    return () => { live = false; };
  }, [moduleId, isPro, enabled, lang]);
  return state;
}

/** Embaralha as opções de cada pergunta (muda a cada tentativa). */
function shuffleQuestions(questions, seed) {
  let s = (seed * 9301 + 49297) % 233280 || 1;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  return questions.map((q) => {
    const opts = q.o.map((text, i) => ({ text, correct: i === 0 }));
    for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
    return { ...q, opts };
  });
}

export function ModuleLocked({ module }) {
  const t = useT();
  const d = useContentDict();
  const list = openModules();
  const prev = list[list.findIndex((m) => m.id === module.id) - 1];
  return (
    <section className="lesson-main quiz-main">
      <div className="card quiz-lock">
        <span className="quiz-lock-ico"><Icon name="lock" size={22} /></span>
        <h2>{t('quiz.lockedTitle')}</h2>
        <p>{t('quiz.lockedText', { n: prev.n, t: tc(d, prev.title) })}</p>
        <a className="btn primary" href={`#/quiz/${prev.id}`}><Icon name="flag" size={15} /> {t('quiz.goQuiz')}</a>
      </div>
    </section>
  );
}

export default function QuizPage({ moduleId, me, progress }) {
  const t = useT();
  const d = useContentDict();
  const list = openModules();
  const idx = list.findIndex((m) => m.id === moduleId);
  const module = list[idx] || list[0];
  const next = list[idx + 1];
  const qState = progress.quiz?.[module.id] || { passed: false, fails: 0 };
  const open = isModuleOpen(modules, progress.quiz, module.id);
  const canPro = !module.pro || me.pro;
  const { questions, error } = useQuiz(module.id, !!module.pro, canPro && open);

  const [attempt, setAttempt] = useState(1);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null); // { passed, right, wrong: Set }
  useEffect(() => { setAttempt(1); setAnswers({}); setResult(null); }, [module.id]);

  const [seed] = useState(() => Math.floor(Math.random() * 1000));
  const qs = useMemo(() => (questions ? shuffleQuestions(questions, seed + attempt * 7) : []), [questions, attempt, seed]);
  const answered = Object.keys(answers).length;

  useEffect(() => { document.title = `${t('quiz.title')} · ${tc(d, module.title)}`; }, [module.id, t, d, module.title]);

  if (!open) return <ModuleLocked module={module} />;

  const head = (
    <div className="card lesson-head">
      <div className="crumbs"><b>{module.n}. {tc(d, module.title)}</b> / {t('quiz.title')}</div>
      <div className="title-row"><h1>{t('quiz.title')}</h1></div>
      <p className="subtitle">{t('quiz.intro', { n: questions?.length || '…' })}</p>
      {qState.passed && !result && <div className="chip teal flat quiz-done-chip"><Icon name="check" size={13} /> {t('quiz.already')}</div>}
    </div>
  );

  if (!canPro) {
    return (
      <section className="lesson-main quiz-main">{head}
        <div className="card quiz-lock">
          <span className="quiz-lock-ico"><Icon name="star" size={22} /></span>
          <p>{t('quiz.proLocked')}</p>
          <a className="btn primary" href="#/pro">{t('lock.seePro')}</a>
        </div>
      </section>
    );
  }
  if (!questions) {
    return <section className="lesson-main quiz-main">{head}<div className="card lesson-head">{error ? t('quiz.loadErr') : t('quiz.loading')}</div></section>;
  }

  const submit = () => {
    const wrong = new Set(qs.map((q, i) => (q.opts[answers[i]]?.correct ? null : i)).filter((i) => i != null));
    const passed = wrong.size === 0;
    const saved = recordQuiz(module.id, passed);
    setResult({ passed, right: qs.length - wrong.size, wrong, fails: saved.fails });
    requestAnimationFrame(() => document.querySelector('.quiz-result')?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
  };
  const retry = () => { setAnswers({}); setResult(null); setAttempt((a) => a + 1); window.scrollTo?.({ top: 0, behavior: 'smooth' }); };
  const fails = result?.fails ?? qState.fails;
  const showReview = !qState.passed && fails >= REVIEW_AFTER && !result?.passed;

  return (
    <section className="lesson-main quiz-main">
      {head}

      {showReview && (
        <div className="card quiz-review">
          <div className="quiz-review-h"><Icon name="warn" size={18} /> <b>{t('quiz.reviewTitle')}</b></div>
          <p>{t('quiz.reviewText', { n: fails })}</p>
          <ul>
            {module.lessons.map((l) => (
              <li key={l.id}><a href={`#/l/${l.id}`}><Icon name="doc" size={13} /> {tc(d, l.title)}</a></li>
            ))}
          </ul>
        </div>
      )}

      <ol className="quiz-list">
        {qs.map((q, i) => {
          const isWrong = result && result.wrong.has(i);
          const isRight = result && !result.wrong.has(i);
          return (
            <li key={`${attempt}-${i}`} className={`card quiz-q${isWrong ? ' wrong' : ''}${isRight && result.passed ? ' right' : ''}`}>
              <div className="quiz-q-n">{t('quiz.question', { i: i + 1, n: qs.length })}</div>
              <h3>{q.q}</h3>
              <div className="quiz-opts" role="radiogroup" aria-label={q.q}>
                {q.opts.map((o, j) => {
                  const on = answers[i] === j;
                  return (
                    <label key={j} className={`quiz-opt${on ? ' on' : ''}${result?.passed && o.correct ? ' good' : ''}`}>
                      <input
                        type="radio"
                        name={`q${attempt}-${i}`}
                        checked={on}
                        disabled={!!result}
                        onChange={() => setAnswers((a) => ({ ...a, [i]: j }))}
                      />
                      <span className="quiz-letter">{String.fromCharCode(65 + j)}</span>
                      <span>{o.text}</span>
                    </label>
                  );
                })}
              </div>
              {isWrong && <div className="quiz-flag"><Icon name="x" size={13} /> {t('quiz.wrongMark')}</div>}
              {result?.passed && <p className="quiz-why"><b>{t('quiz.why')}</b> {q.x}</p>}
            </li>
          );
        })}
      </ol>

      {!result && (
        <div className="card quiz-bar">
          <span>{t('quiz.answered', { a: answered, n: qs.length })}</span>
          <button className="btn primary" disabled={answered < qs.length} onClick={submit}>
            <Icon name="check" size={15} /> {t('quiz.submit')}
          </button>
        </div>
      )}

      {result && !result.passed && (
        <div className="card quiz-result bad">
          <b>{t('quiz.score', { k: result.right, n: qs.length })}</b>
          <p>{t('quiz.mustAll')} {t('quiz.attempts', { n: result.fails })}</p>
          <button className="btn primary" onClick={retry}><Icon name="replay" size={15} /> {t('quiz.retry')}</button>
        </div>
      )}

      {result?.passed && (
        <div className="card quiz-result good">
          <b>{t('quiz.passTitle')}</b>
          {next ? (
            <>
              <p>{t('quiz.passNext', { n: next.n, t: tc(d, next.title) })}</p>
              <a className="btn primary" href={`#/l/${next.lessons[0].id}`}><span>{t('quiz.goNext')}</span><Icon name="right" size={15} /></a>
            </>
          ) : <p>{t('quiz.lastModule')}</p>}
        </div>
      )}
    </section>
  );
}
