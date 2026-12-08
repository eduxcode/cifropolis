import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import Icon from './Icon.jsx';
import Text from '../lib/Text.jsx';
import Scene, { foldScene } from '../engine/Scene.jsx';
import { PacketIcon, PACKET_LABEL } from '../engine/sprites.jsx';
import { WIDGETS } from '../widgets/Widgets.jsx';
import { markStep, markRecent, go } from '../lib/hooks.js';
import { allLessons } from '../../content/catalog.js';
import { CHECKOUT_URL, PRICE_FIRST } from '../config.js';
import { useT } from '../lib/i18n.js';

const TAG_CHIP = {
  'INÍCIO': 'sky', CENÁRIO: 'sky', PROBLEMA: 'rose', SOLUÇÃO: 'lime', 'IDEIA-CHAVE': 'amber',
  RESUMO: 'violet', 'MÃO NA MASSA': 'teal', CUIDADO: 'amber', ANALOGIA: 'sky', VARIANTE: 'rose', 'O TRUQUE': 'rose',
};
const NOTE_ICON = { warn: 'warn', info: 'info', tip: 'sparkle', br: 'br' };

/**
 * Cartão flutuante dentro da cena: o do passo (`step.panel`) ou, no último passo,
 * um placar automático com o valor final de cada indicador.
 */
function stepPanel(lesson, idx, stats, t) {
  const step = lesson.steps[idx];
  if (step.panel) return step.panel;
  if (idx !== lesson.steps.length - 1 || !lesson.stats?.length) return null;
  const rows = lesson.stats
    .map((s) => {
      const raw = stats[s.id];
      const v = raw && typeof raw === 'object' ? raw : { v: raw };
      return v.v == null || v.v === '—' ? null : [s.label, String(v.v), v.tone];
    })
    .filter(Boolean);
  return rows.length ? { title: t('lesson.scorecard'), rows, auto: true } : null;
}

function ScenePanel({ panel, idx }) {
  const his = [].concat(panel.hi ?? []);
  return (
    <div key={panel.title} className={`scene-panel ${panel.at === 'right' ? 'right' : 'left'} ${panel.tone || 'info'}`}>
      <h4>{panel.title}</h4>
      {panel.items && (
        <ol>
          {panel.items.map((it, i) => (
            <li key={`${idx}-${it}`} className={his.includes(i) ? 'hi' : undefined} style={{ animationDelay: `${0.35 + i * 0.12}s` }}>
              <i>{i + 1}</i><span><Text>{it}</Text></span>
            </li>
          ))}
        </ol>
      )}
      {panel.rows && (
        <table>
          <tbody>
            {panel.rows.map(([k, v, tone], i) => (
              <tr key={`${idx}-${k}`} style={{ animationDelay: `${0.35 + i * 0.12}s` }}>
                <th>{k}</th>
                <td><span className={`sc-chip ${tone || 'info'}`}>{v}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {panel.foot && <p className="sp-foot"><Text>{panel.foot}</Text></p>}
    </div>
  );
}

// em telas estreitas o cartão vai para baixo da cena, então a câmera não reserva espaço
const WIDE = '(min-width: 861px)';
const subscribeWide = (cb) => { const m = window.matchMedia(WIDE); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb); };
const useWide = () => useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches, () => true);

function LessonHeader({ meta, stepsCount }) {
  const t = useT();
  return (
    <div className="card lesson-head">
      <div className="crumbs"><b>{meta.module.n}. {meta.module.title}</b> / {t('lesson.of', { i: meta.index + 1, n: meta.count })}</div>
      <div className="title-row">
        <h1>{meta.title}</h1>
        <div className="chips">
          <span className="chip amber"><Icon name="clock" size={13} /> {t('lesson.min', { n: meta.minutes })}</span>
          <span className="chip lime"><Icon name="bars" size={13} /> {t(`level.${meta.level}`)}</span>
          {stepsCount ? <span className="chip violet"><Icon name="list" size={13} /> {t('lesson.steps', { n: stepsCount })}</span> : null}
          {meta.isNew && <span className="chip teal">{t('lesson.new')}</span>}
        </div>
      </div>
      <p className="subtitle">{meta.summary}</p>
    </div>
  );
}

export function LessonView({ meta, lesson, step: rawStep }) {
  const t = useT();
  const total = lesson.steps.length;
  const idx = Math.min(Math.max(0, rawStep), total - 1);
  const step = lesson.steps[idx];
  const [paused, setPaused] = useState(false);
  const [replay, setReplay] = useState(0);
  const { stats } = useMemo(() => foldScene(lesson, idx), [lesson, idx]);

  const goStep = (i) => go(`/l/${lesson.id}/${Math.min(Math.max(0, i), total - 1) + 1}`);
  const nextLesson = allLessons[allLessons.findIndex((l) => l.id === lesson.id) + 1];
  const curModule = allLessons.find((l) => l.id === lesson.id)?.module;

  useEffect(() => { markStep(lesson.id, idx, total); }, [lesson.id, idx, total]);
  useEffect(() => { markRecent(lesson.id, idx, step.title); }, [lesson.id, idx, step.title]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest('input, textarea, select, [contenteditable]') || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowRight') goStep(idx + 1);
      else if (e.key === 'ArrowLeft') goStep(idx - 1);
      else if (e.key.toLowerCase() === 'r') setReplay((n) => n + 1);
      else if (e.key === ' ' && e.target === document.body) { e.preventDefault(); setPaused((p) => !p); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const Widget = step.widget && WIDGETS[step.widget.type];
  const panel = Widget ? null : stepPanel(lesson, idx, stats, t);
  const wide = useWide();
  const prevStats = useMemo(() => (idx > 0 ? foldScene(lesson, idx - 1).stats : {}), [lesson, idx]);
  const valOf = (raw) => (raw && typeof raw === 'object' ? raw.v : raw);

  return (
    <>
      <section className="lesson-main">
        <LessonHeader meta={meta} stepsCount={total} />

        <div className="card stage">
          <div className="stage-top">
            {lesson.stats.map((s) => {
              const raw = stats[s.id];
              const val = raw && typeof raw === 'object' ? raw : { v: raw ?? '—' };
              return (
                <div key={`${s.id}:${val.v}`} className={`stat${val.tone ? ` ${val.tone}` : ''}${idx > 0 && valOf(prevStats[s.id]) !== valOf(raw) ? ' flash' : ''}`}>
                  <label><Icon name={s.icon} size={11} /> {s.label}</label>
                  <output key={String(val.v)} className={idx > 0 || replay > 0 ? 'pop' : undefined}>{val.v}</output>
                </div>
              );
            })}
            {!Widget && (
              <div className="stage-ctrl">
                <button className="btn sm" onClick={() => setReplay((n) => n + 1)}><Icon name="replay" size={14} /> <span className="ctrl-lbl">{t('lesson.replay')}</span></button>
                <button className="btn sm" onClick={() => setPaused((p) => !p)} aria-pressed={paused}>
                  <Icon name={paused ? 'play' : 'pause'} size={14} /> <span className="ctrl-lbl">{paused ? t('lesson.resume') : t('lesson.pause')}</span>
                </button>
              </div>
            )}
          </div>
          {Widget ? (
            <div className="widget-wrap"><Widget key={`${lesson.id}-${idx}`} {...step.widget} /></div>
          ) : (
            <div className="scene-wrap">
              <Scene key={`${lesson.id}-${replay}`} lesson={lesson} idx={idx} paused={paused} panelSide={panel && wide ? (panel.at === 'right' ? 'right' : 'left') : null} aspect={wide ? 16 / 8.6 : null} reserveTop={wide ? 0.13 : 0} />
              {panel && <ScenePanel key={`${replay}-${panel.title}`} panel={panel} idx={idx} />}
            </div>
          )}
          {!Widget && (
            <div className="legend">
              {lesson.legend.map((k) => (
                <span key={k}>
                  <svg width="26" height="20" viewBox="-13 -10 26 20" aria-hidden="true"><PacketIcon kind={k} text={k === 'text' || k === 'code' ? '…' : undefined} size={0.85} /></svg>
                  {k === 'text' ? t('lesson.message') : t(`pk.${k}`) === `pk.${k}` ? PACKET_LABEL[k] : t(`pk.${k}`)}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="card timeline">
          <div className="timeline-head"><span>{t('lesson.inThis')}</span><small>{t('lesson.stepOf', { i: idx + 1, n: total })}</small></div>
          <div className="steps-row">
            {lesson.steps.map((s, i) => (
              <button key={i} className={`step-dot${i < idx ? ' past' : ''}${i === idx ? ' cur' : ''}`} onClick={() => goStep(i)} aria-current={i === idx ? 'step' : undefined}>
                <i>{i + 1}</i>
                {s.key}
              </button>
            ))}
          </div>
        </div>
      </section>

      <aside className="side">
        <div className="card step-panel" aria-live="polite">
          <header>
            <span>{t('lesson.STEP', { i: idx + 1, n: total })}</span>
            <span className={`chip ${TAG_CHIP[step.tagPt || step.tag] || 'sky'}`}>{step.tag}</span>
          </header>
          <h2>{step.title}</h2>
          <div className="step-body">
            {step.body.map((p, i) => <p key={i}><Text>{p}</Text></p>)}
            {step.note && (
              <div className={`note ${step.note.tone || 'info'}`}>
                <span className="nico"><Icon name={NOTE_ICON[step.note.tone] || 'info'} size={15} /></span>
                <div><b>{step.note.title}</b><p><Text>{step.note.text}</Text></p></div>
              </div>
            )}
            {step.changed && (
              <div className="changed">
                <h4>{t('lesson.changed')}</h4>
                <ul>{step.changed.map((c) => <li key={c}>{c}</li>)}</ul>
              </div>
            )}
          </div>
          <div className="nav-row">
            <button className="btn" onClick={() => goStep(idx - 1)} disabled={idx === 0}><Icon name="left" size={15} /> {t('lesson.back')}</button>
            {idx < total - 1 ? (
              <button className="btn primary" onClick={() => goStep(idx + 1)}>
                <span>{t('lesson.next', { k: lesson.steps[idx + 1].key })}</span><Icon name="right" size={15} />
              </button>
            ) : curModule && (!nextLesson || nextLesson.module.id !== curModule.id) ? (
              <a className="btn primary" href={`#/quiz/${curModule.id}`}><span>{t('quiz.toQuiz')}</span><Icon name="flag" size={15} /></a>
            ) : nextLesson ? (
              <a className="btn primary" href={`#/l/${nextLesson.id}`}><span>{t('lesson.nextLesson')}</span><Icon name="right" size={15} /></a>
            ) : (
              <a className="btn primary" href="#/desafios"><span>{t('lesson.toChallenges')}</span><Icon name="right" size={15} /></a>
            )}
          </div>
          <div className="hint"><kbd>←</kbd> <kbd>→</kbd> {t('lesson.hintStep')} · <kbd>R</kbd> {t('lesson.hintReplay')} · <kbd>{t('lesson.hintSpace')}</kbd> {t('lesson.hintPause')}</div>
        </div>
        <div className="card goals">
          <h3>{t('lesson.goals')}</h3>
          <ul>
            {lesson.goals.map((g) => (
              <li key={g.t} className={`${idx >= g.s ? 'on' : ''}${idx === g.s ? ' just' : ''}`}>
                <span className="box">{idx >= g.s && <Icon name="check" size={11} stroke={3} />}</span>
                {g.t}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </>
  );
}

/** Tela de lição Pro para quem ainda não assinou. */
export function LockedLesson({ meta, me }) {
  const t = useT();
  const price = t('pro.perMonth');
  return (
    <>
      <section className="lesson-main">
        <LessonHeader meta={meta} />
        <div className="card locked">
          <div className="locked-art">
            <div style={{ textAlign: 'center' }}>
              <div className="chip violet" style={{ fontSize: 13 }}><Icon name="lock" size={14} /> {t('lock.lessonPro')}</div>
            </div>
          </div>
          <h2 style={{ margin: 0 }}>{t('lock.whatsInside')}</h2>
          <ul>{(meta.teaser || []).map((t) => <li key={t}>{t}</li>)}</ul>
          <div className="row" style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <a className="btn primary" href={CHECKOUT_URL} target="_blank" rel="noopener noreferrer">
              <Icon name="star" size={15} /> {t('lock.subscribe', { price })}
            </a>
            <a className="btn" href="#/pro">{t('lock.seePro')}</a>
            {!me.email && <a className="btn ghost" href="#/entrar">{t('lock.already')}</a>}
          </div>
          <small style={{ color: 'var(--muted)' }}>{t('pro.priceNote', { first: PRICE_FIRST })}. {t('lock.sameEmail')}</small>
        </div>
      </section>
      <aside className="side">
        <div className="card step-panel" style={{ minHeight: 0 }}>
          <header><span>PRO</span><span className="chip violet">{t('lock.blocked')}</span></header>
          <h2>{t('lock.partOf')}</h2>
          <div className="step-body">
            <p>{t('lock.why')}</p>
            {me.email && !me.pro && (
              <div className="note tip">
                <span className="nico"><Icon name="info" size={15} /></span>
                <div><b>{t('lock.paid')}</b><p>{t('lock.paidText', { email: me.email })}</p></div>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
