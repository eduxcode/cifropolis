import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import { useLang } from '../lib/i18n.js';
import { load, save } from '../lib/hooks.js';

// Tutorial de primeira visita: destaca uma parte da tela por vez e explica com um card.
// Passos cujo alvo não está visível (ex.: menu lateral fechado no celular) são pulados.
export const TOUR_KEY = 'cm-tour-v1';
const START_EVENT = 'cm:tour-start';
export const startTour = () => window.dispatchEvent(new Event(START_EVENT));

const STEPS = [
  {
    title: ['Bem-vindo à Cifrópolis 👋', 'Welcome to Cifrópolis 👋'],
    text: [
      'Aqui você aprende criptografia e segurança vendo uma cidade animada em ação. Este tour rápido mostra onde fica cada coisa. Use as setas para avançar ou pule quando quiser.',
      'Here you learn cryptography and security by watching an animated city in action. This quick tour shows where everything is. Use the arrows to move on, or skip whenever you like.',
    ],
  },
  {
    sel: '.course-tree',
    title: ['Os módulos do curso', 'The course modules'],
    text: [
      'O curso é dividido em módulos, e cada um tem várias lições. Clique num módulo para abrir as lições dele. O número à direita mostra quantas você já terminou.',
      'The course is split into modules, each with several lessons. Click a module to open its lessons. The number on the right shows how many you have finished.',
    ],
  },
  {
    sel: '.quiz-link',
    title: ['Um quiz no fim de cada módulo', 'A quiz at the end of each module'],
    text: [
      'Para liberar o próximo módulo, acerte todas as perguntas do quiz. Pode tentar quantas vezes precisar; se errar 3 vezes, sugerimos revisar as lições. Módulos ainda bloqueados aparecem com cadeado.',
      'To unlock the next module, get every quiz question right. You can try as often as you need; after 3 misses we suggest reviewing the lessons. Modules still locked show a padlock.',
    ],
  },
  {
    sel: '.scene-wrap',
    title: ['A cena animada', 'The animated scene'],
    text: [
      'Cada passo da lição vira uma animação: pessoas, servidores e mensagens circulando pela cidade. Os nomes ficam embaixo de cada objeto e os balões mostram o que está acontecendo.',
      'Each lesson step becomes an animation: people, servers and messages moving around the city. Names sit under each object and the bubbles show what is happening.',
    ],
  },
  {
    sel: '.stage-top .stat',
    title: ['O placar', 'The scoreboard'],
    text: [
      'Estes números mudam a cada passo e piscam quando algo importante acontece, como a Eva conseguir ler a mensagem ou uma chave ser quebrada.',
      'These numbers change at each step and flash when something important happens, like Eva being able to read the message or a key being broken.',
    ],
  },
  {
    sel: '.stage-ctrl',
    title: ['Repetir e pausar', 'Replay and pause'],
    text: [
      'Perdeu alguma coisa? Repita a animação do passo ou pause para olhar com calma.',
      'Missed something? Replay the step\'s animation or pause to take a closer look.',
    ],
  },
  {
    sel: '.step-panel',
    title: ['A explicação do passo', 'The step explanation'],
    text: [
      'Aqui fica o texto de cada passo. Use "Próximo" e "Voltar" para andar pela lição, ou as setas ← → do teclado. A tecla R repete e a barra de espaço pausa.',
      'Each step\'s text lives here. Use "Next" and "Back" to move through the lesson, or the ← → arrow keys. R replays and the space bar pauses.',
    ],
  },
  {
    sel: '.timeline',
    title: ['Todos os passos da lição', 'All the lesson steps'],
    text: [
      'A linha do tempo mostra os passos da lição. Clique em qualquer um para pular direto para ele.',
      'The timeline shows the lesson\'s steps. Click any of them to jump straight there.',
    ],
  },
  {
    sel: '.goals',
    title: ['O que você vai aprender', 'What you will learn'],
    text: [
      'Os objetivos da lição vão sendo marcados conforme você avança.',
      'The lesson goals get ticked off as you move forward.',
    ],
  },
  {
    sel: '.progress-card',
    title: ['Seu progresso', 'Your progress'],
    text: [
      'Clique aqui para ver quantas lições você já concluiu e como está cada módulo. O progresso fica salvo neste navegador.',
      'Click here to see how many lessons you have finished and how each module is going. Progress is saved in this browser.',
    ],
  },
  {
    sel: '.search-btn',
    title: ['Busca rápida', 'Quick search'],
    text: [
      'Procure qualquer lição, conceito ou desafio. Atalho: ⌘K no Mac ou Ctrl K no Windows. Ela também mostra as lições que você abriu por último.',
      'Find any lesson, concept or challenge. Shortcut: ⌘K on Mac or Ctrl K on Windows. It also shows the lessons you opened most recently.',
    ],
  },
  {
    sel: '.tabs a[href="#/desafios"]',
    title: ['Desafios', 'Challenges'],
    text: [
      'Coloque em prática o que aprendeu: decifre mensagens, encontre arquivos adulterados e resolva casos.',
      'Put what you learned into practice: crack messages, find tampered files and solve cases.',
    ],
  },
  {
    sel: '.lang-pick',
    title: ['Idioma e tema', 'Language and theme'],
    text: [
      'Troque o idioma do site inteiro aqui. Ao lado, o botão da lua alterna entre o tema claro e o escuro.',
      'Switch the whole site\'s language here. Next to it, the moon button toggles between light and dark themes.',
    ],
  },
  {
    sel: '.tabs a[href="#/pro"]',
    title: ['Plano Pro', 'Pro plan'],
    text: [
      'Os módulos 1 a 4 são grátis. O Pro libera os módulos seguintes: Wi-Fi, golpes do Brasil, senhas, dinheiro, cripto, IA, computação quântica e muito mais.',
      'Modules 1 to 4 are free. Pro unlocks the rest: Wi-Fi, Brazilian scams, passwords, money, crypto, AI, quantum computing and more.',
    ],
  },
  {
    title: ['Tudo pronto!', 'All set!'],
    text: [
      'Comece pela primeira lição e siga no seu ritmo. Se quiser ver este tour de novo, clique no botão "?" no topo do menu de módulos.',
      'Start with the first lesson and go at your own pace. To see this tour again, click the "?" button at the top of the modules menu.',
    ],
    last: true,
  },
];

const PAD = 8;
const GAP = 14;

function targetRect(sel) {
  if (!sel) return null;
  const els = [...document.querySelectorAll(sel)].filter((e) => {
    const r = e.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    const st = getComputedStyle(e);
    if (st.visibility === 'hidden' || st.display === 'none') return false;
    // fora da tela na horizontal (gaveta fechada do celular)
    return r.right > 0 && r.left < window.innerWidth;
  });
  if (!els.length) return null;
  const first = els[0].getBoundingClientRect();
  let { left, top, right, bottom } = first;
  // vários alvos lado a lado (ex.: os cards do placar) viram um só destaque
  for (const e of els.slice(1)) {
    const r = e.getBoundingClientRect();
    if (Math.abs(r.top - first.top) > 40) continue;
    left = Math.min(left, r.left); top = Math.min(top, r.top); right = Math.max(right, r.right); bottom = Math.max(bottom, r.bottom);
  }
  return { el: els[0], left, top, right, bottom, width: right - left, height: bottom - top };
}

/** Escolhe o lado do alvo com mais espaço para o card e mantém o card dentro da tela. */
function placeCard(r, cw, ch) {
  const vw = window.innerWidth, vh = window.innerHeight;
  if (!r) return { left: (vw - cw) / 2, top: Math.max(16, (vh - ch) / 2), side: 'center' };
  const space = { right: vw - r.right, left: r.left, bottom: vh - r.bottom, top: r.top };
  const fits = {
    right: space.right >= cw + GAP + PAD + 8,
    left: space.left >= cw + GAP + PAD + 8,
    bottom: space.bottom >= ch + GAP + PAD + 8,
    top: space.top >= ch + GAP + PAD + 8,
  };
  const order = r.height > vh * 0.5 ? ['right', 'left', 'bottom', 'top'] : ['bottom', 'top', 'right', 'left'];
  const side = order.find((s) => fits[s]) || 'inside';
  const clampX = (x) => Math.min(Math.max(12, x), vw - cw - 12);
  const clampY = (y) => Math.min(Math.max(12, y), vh - ch - 12);
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  if (side === 'right') return { left: r.right + PAD + GAP, top: clampY(cy - ch / 2), side };
  if (side === 'left') return { left: r.left - PAD - GAP - cw, top: clampY(cy - ch / 2), side };
  if (side === 'bottom') return { left: clampX(cx - cw / 2), top: r.bottom + PAD + GAP, side };
  if (side === 'top') return { left: clampX(cx - cw / 2), top: r.top - PAD - GAP - ch, side };
  return { left: clampX(cx - cw / 2), top: clampY(vh - ch - 16), side };
}

export default function Tour({ enabled }) {
  const lang = useLang();
  const L = lang === 'en' ? 1 : 0;
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  const [rect, setRect] = useState(null);
  const [pos, setPos] = useState(null);
  const cardRef = useRef(null);

  // primeira visita: abre sozinho quando a tela de aula estiver montada
  useEffect(() => {
    if (!enabled || load(TOUR_KEY, null)) return undefined;
    const id = setTimeout(() => { if (document.querySelector('.lesson-main')) { setI(0); setOpen(true); } }, 900);
    return () => clearTimeout(id);
  }, [enabled]);

  useEffect(() => {
    const onStart = () => { if (window.location.hash && !/^#\/(l\/|$)/.test(window.location.hash)) window.location.hash = '/'; setI(0); setOpen(true); };
    window.addEventListener(START_EVENT, onStart);
    return () => window.removeEventListener(START_EVENT, onStart);
  }, []);

  const finish = useCallback(() => { save(TOUR_KEY, { done: true, at: Date.now() }); setOpen(false); }, []);

  // anda para o próximo passo cujo alvo existe na tela
  const go = useCallback((dir) => {
    setI((cur) => {
      let n = cur + dir;
      while (n > 0 && n < STEPS.length - 1 && STEPS[n].sel && !targetRect(STEPS[n].sel)) n += dir;
      return Math.min(Math.max(0, n), STEPS.length - 1);
    });
  }, []);

  const step = STEPS[i];

  // mede o alvo (e acompanha rolagem / mudança de tamanho)
  useLayoutEffect(() => {
    if (!open) return undefined;
    let raf = 0;
    const t = targetRect(step.sel);
    if (t) {
      const vh = window.innerHeight;
      if (t.top < 60 || t.bottom > vh - 20) t.el.scrollIntoView({ block: t.height > vh * 0.6 ? 'start' : 'center', behavior: 'smooth' });
    }
    const measure = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setRect(targetRect(step.sel)));
    };
    measure();
    const timers = [150, 400, 700].map((ms) => setTimeout(measure, ms));
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => {
      cancelAnimationFrame(raf); timers.forEach(clearTimeout);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [open, i, step.sel]);

  useLayoutEffect(() => {
    if (!open || !cardRef.current) return;
    const c = cardRef.current.getBoundingClientRect();
    setPos(placeCard(rect, c.width, c.height));
  }, [open, rect, i, lang]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); if (step.last) finish(); else go(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); go(-1); }
      else if (e.key === 'Escape') { e.preventDefault(); finish(); }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, step.last, go, finish]);

  useEffect(() => { if (open) cardRef.current?.focus({ preventScroll: true }); }, [open, i]);

  if (!open) return null;
  const hole = rect && step.sel ? {
    left: rect.left - PAD, top: rect.top - PAD, width: rect.width + PAD * 2, height: rect.height + PAD * 2,
  } : null;
  const visibleSteps = STEPS.map((s, k) => k).filter((k) => !STEPS[k].sel || k === i || targetRect(STEPS[k].sel));
  const n = visibleSteps.indexOf(i) + 1;

  return (
    <div className="tour" role="dialog" aria-modal="true" aria-labelledby="tour-title">
      <div className={`tour-shade${hole ? '' : ' full'}`} style={hole || undefined} />
      {hole && <div className="tour-ring" style={hole} />}
      <div
        ref={cardRef}
        tabIndex={-1}
        className={`tour-card side-${pos?.side || 'center'}`}
        style={pos ? { left: pos.left, top: pos.top } : { visibility: 'hidden' }}
        key={i}
      >
        <div className="tour-top">
          <span className="tour-count">{n} / {visibleSteps.length}</span>
          <button className="tour-skip" onClick={finish}>{lang === 'en' ? 'Skip tutorial' : 'Pular tutorial'}</button>
        </div>
        <h3 id="tour-title">{step.title[L]}</h3>
        <p>{step.text[L]}</p>
        <div className="tour-foot">
          <div className="tour-dots" aria-hidden="true">
            {visibleSteps.map((k) => <i key={k} className={k === i ? 'on' : k < i ? 'past' : ''} />)}
          </div>
          <div className="tour-nav">
            <button className="icon-btn" onClick={() => go(-1)} disabled={i === 0} aria-label={lang === 'en' ? 'Previous step' : 'Passo anterior'}>
              <Icon name="left" size={15} />
            </button>
            {step.last ? (
              <button className="btn primary sm" onClick={finish}>{lang === 'en' ? 'Start learning' : 'Começar'} <Icon name="right" size={14} /></button>
            ) : (
              <button className="btn primary sm tour-next" onClick={() => go(1)} aria-label={lang === 'en' ? 'Next step' : 'Próximo passo'}>
                {i === 0 ? (lang === 'en' ? 'Show me' : 'Vamos lá') : ''}<Icon name="right" size={15} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
