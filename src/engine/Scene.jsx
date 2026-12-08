import { useEffect, useMemo, useRef, useState } from 'react';
import { iso, Pill, TW, TH } from './iso.jsx';
import { Sprite, GroundTile, PacketIcon, HEIGHT, LabelIcon, iconForKind } from './sprites.jsx';

/**
 * Estado acumulado de uma cena até o passo `idx`.
 * nodes/edges/stats acumulam passo a passo; flows e tags valem só no passo atual.
 */
export function foldScene(lesson, idx) {
  const nodeState = {};
  const edgeState = {};
  const stats = {};
  for (let i = 0; i <= idx; i++) {
    const s = lesson.steps[i];
    Object.assign(nodeState, s.nodes);
    Object.assign(edgeState, s.edges);
    Object.assign(stats, s.stats);
  }
  return { nodeState, edgeState, stats };
}

const EDGE_COLORS = {
  plain: 'var(--ink)',
  dashed: 'var(--ink)',
  locked: '#3d9a56',
  cut: '#cf6236',
  tap: '#8a6cc9',
};

const TAG_TONES = {
  bad: ['var(--rose)', 'var(--rose-ink)'],
  good: ['var(--lime)', 'var(--lime-ink)'],
  info: ['var(--sky)', 'var(--sky-ink)'],
  warn: ['var(--amber)', 'var(--amber-ink)'],
  violet: ['var(--violet)', 'var(--violet-ink)'],
};

const WIDE_KIND = new Set(['bank', 'factory', 'plant', 'house', 'shop', 'office', 'miner', 'ship', 'car']);
const S = 1.28; // escala dos objetos na cena
const ANCHOR_UP = 24;
const hashDelay = (id) => [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7) / 997;
const PERIOD = 2600;


/* ── espaço para cada objeto ───────────────────────────
 * Cada objeto ocupa uma "pegada" na tela: o desenho, o nome embaixo e o maior balão
 * que ele terá acima em qualquer passo. Objetos que aparecem juntos e cujas pegadas
 * se cruzam são afastados (relaxamento simples), uma vez por lição. Assim nomes e
 * balões ficam sempre presos ao próprio objeto, sem nada por cima.
 */
const pillW = (text, size, icon) => String(text).length * size * 0.6 + 20 + (icon ? 14 : 0);
export function spriteHalf(n) {
  if (n.kind === 'hub') return Math.max(86, (n.label || '').length * 8.6 + 34) / 2 + 6;
  if (n.kind === 'badge') return ((n.props?.text || n.label || '').length * 9 + 26) / 2;
  if (n.kind === 'person' || n.kind === 'robot') return 24;
  return WIDE_KIND.has(n.kind) ? 50 : 36;
}
const hasLabel = (n) => n.label && n.kind !== 'hub' && n.kind !== 'badge';

function spreadScene(lesson) {
  const src = lesson.scene;
  const tagW = {};
  for (const st of lesson.steps) for (const t of st.tags || []) tagW[t.n] = Math.max(tagW[t.n] || 0, pillW(t.t, 12.5, false));
  const GAP = 10;
  const items = src.nodes.map((n) => {
    const [x, y] = iso(...n.at);
    const half = Math.max(spriteHalf(n) * S, hasLabel(n) ? pillW(n.label, 12.5, true) / 2 : 0, (tagW[n.id] || 0) / 2) + GAP / 2;
    const up = (HEIGHT[n.kind] || 50) * S + (tagW[n.id] ? 32 : 0) + GAP / 2;
    const down = (hasLabel(n) ? 52 : 18) + GAP / 2;
    return { n, x, y, half, up, down, from: n.show ?? 0, to: n.hide ?? Infinity };
  });
  const meet = (a, b) => a.from < b.to && b.from < a.to;
  for (let it = 0; it < 400; it++) {
    let moved = false;
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j];
      if (!meet(a, b)) continue;
      const ox = Math.min(a.x + a.half, b.x + b.half) - Math.max(a.x - a.half, b.x - b.half);
      const oy = Math.min(a.y + a.down, b.y + b.down) - Math.max(a.y - a.up, b.y - b.up);
      if (ox <= 0 || oy <= 0) continue;
      moved = true;
      // empurra pelo eixo de menor sobreposição, metade para cada lado
      if (ox * 0.8 < oy) {
        const d = (ox / 2 + 0.5) * (a.x <= b.x ? 1 : -1);
        a.x -= d; b.x += d;
      } else {
        const d = (oy / 2 + 0.5) * (a.y <= b.y ? 1 : -1);
        a.y -= d; b.y += d;
      }
    }
    if (!moved) break;
  }
  // volta para coordenadas da grade (inverso da projeção isométrica)
  const nodes = items.map(({ n, x, y }) => ({ ...n, at: [(x / TW + y / TH) / 2, (y / TH - x / TW) / 2] }));
  return { ...src, nodes };
}

function edgeGeom(a, b, bend = 0) {
  const [ax, ay] = iso(...a.at);
  const [bx, by] = iso(...b.at);
  const A = [ax, ay - ANCHOR_UP];
  const B = [bx, by - ANCHOR_UP];
  const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
  const dx = B[0] - A[0], dy = B[1] - A[1];
  const len = Math.hypot(dx, dy) || 1;
  const C = [mx - (dy / len) * bend, my + (dx / len) * bend];
  const at = (t) => [
    (1 - t) ** 2 * A[0] + 2 * (1 - t) * t * C[0] + t ** 2 * B[0],
    (1 - t) ** 2 * A[1] + 2 * (1 - t) * t * C[1] + t ** 2 * B[1],
  ];
  const pad = Math.min(0.42, 44 / len);
  return { A, B, C, at, t0: pad, t1: 1 - pad, len };
}

const path = (g, sx, sy, ex, ey) => `M${sx},${sy} Q${g.C[0]},${g.C[1]} ${ex},${ey}`;

function useClock(running) {
  const [now, setNow] = useState(0);
  const start = useRef(performance.now());
  useEffect(() => {
    if (!running) return;
    let raf;
    const tick = (t) => {
      setNow(t - start.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running]);
  return now;
}

/**
 * Lembra o que estava na tela no passo anterior para animar só o que mudou:
 * objetos/linhas que entram, linhas que trocam de estilo e objetos que mudam de estado.
 * Na primeira montagem tudo "entra" em cascata. Calculado uma vez por passo.
 */
function useStepDiff(idx, nodes, edges, nodeState) {
  const mem = useRef(null);
  const m = mem.current;
  if (m && m.idx === idx) return m.diff;

  const first = !m;
  const prevNodes = m?.nodes || new Map();
  const prevEdges = m?.edges || new Map();
  const gen = m?.gen || {};
  const order = new Map(nodes.map((n, i) => [n.id, i]));

  const nodeDelay = {};
  const enterN = new Set(), bumpN = new Set();
  let k = 0;
  for (const n of nodes) {
    const st = nodeState[n.id] || 'normal';
    if (!prevNodes.has(n.id)) {
      enterN.add(n.id);
      gen[`n:${n.id}`] = (gen[`n:${n.id}`] || 0) + 1;
      nodeDelay[n.id] = first ? 0.05 + order.get(n.id) * 0.08 : 0.05 + k++ * 0.1;
    } else if (prevNodes.get(n.id) !== st && st !== 'dim' && st !== 'normal') {
      bumpN.add(n.id);
      gen[`s:${n.id}`] = (gen[`s:${n.id}`] || 0) + 1;
      nodeDelay[n.id] = 0.1 + k++ * 0.08;
    }
  }
  const lastNode = Math.max(0, ...Object.values(nodeDelay));

  const edgeDelay = {};
  const enterE = new Set();
  let j = 0;
  for (const e of edges) {
    if (prevEdges.get(e.id) === e.style) continue;
    enterE.add(e.id);
    gen[`e:${e.id}`] = (gen[`e:${e.id}`] || 0) + 1;
    const ends = Math.max(nodeDelay[e.a] ?? 0, nodeDelay[e.b] ?? 0);
    edgeDelay[e.id] = (first ? ends + 0.3 : Math.max(ends + 0.25, 0.15 + j * 0.12));
    j++;
  }
  const lastEdge = Math.max(0, ...Object.values(edgeDelay));

  const diff = {
    first, enterN, bumpN, enterE, nodeDelay, edgeDelay, gen: { ...gen },
    // pacotes e balões só aparecem depois que o "palco" montou
    flowDelay: Math.min(2.2, Math.max(lastNode + 0.35, lastEdge + 0.6)),
    tagDelay: Math.min(2, lastNode + 0.4),
  };
  mem.current = {
    idx, gen, diff,
    nodes: new Map(nodes.map((n) => [n.id, nodeState[n.id] || 'normal'])),
    edges: new Map(edges.map((e) => [e.id, e.style])),
  };
  return diff;
}

const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** Anima a viewBox até o alvo (a "câmera" se reenquadra conforme a cena cresce). */
function useCamera(target) {
  const [box, setBox] = useState(target);
  const cur = useRef(target);
  const key = target.map((v) => v.toFixed(1)).join(',');
  useEffect(() => {
    const from = cur.current;
    const to = target;
    if (reduced || from.every((v, i) => Math.abs(v - to[i]) < 0.5)) { cur.current = to; setBox(to); return undefined; }
    let raf;
    const t0 = performance.now();
    const DUR = 850;
    const tick = (now) => {
      const k = easeInOut(Math.min(1, (now - t0) / DUR));
      const b = from.map((v, i) => v + (to[i] - v) * k);
      cur.current = b;
      setBox(b);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return box;
}

export default function Scene({ lesson, idx, paused, panelSide, aspect: fixedAspect, reserveTop = 0.13 }) {
  const scene = useMemo(() => spreadScene(lesson), [lesson]);
  const step = lesson.steps[idx];
  const { nodeState, edgeState } = useMemo(() => foldScene(lesson, idx), [lesson, idx]);
  const byId = useMemo(() => Object.fromEntries(scene.nodes.map((n) => [n.id, n])), [scene]);

  const visibleNode = (n) => (n.show ?? 0) <= idx && nodeState[n.id] !== 'hidden' && (n.hide == null || idx < n.hide);
  const nodes = scene.nodes.filter(visibleNode).sort((a, b) => a.at[0] + a.at[1] - (b.at[0] + b.at[1]));
  const visible = new Set(nodes.map((n) => n.id));

  const edges = scene.edges
    .filter((e) => (e.show ?? 0) <= idx && (e.hide == null || idx < e.hide) && visible.has(e.a) && visible.has(e.b))
    .map((e) => ({ ...e, style: edgeState[e.id] || e.style || 'plain' }))
    .filter((e) => e.style !== 'hidden');
  const edgeById = Object.fromEntries(edges.map((e) => [e.id, e]));

  const flows = (step.flows || []).filter((f) => edgeById[f.e]);
  const diff = useStepDiff(idx, nodes, edges, nodeState);
  const clock = useClock(!paused && flows.length > 0);
  const sec = (v) => `${v.toFixed(2)}s`;
  // quem "fala" neste passo ganha um anel de destaque no chão
  const spotTone = {};
  for (const t of step.tags || []) if (!spotTone[t.n]) spotTone[t.n] = t.tone || 'info';

  // quadro completo (todas as posições da cena): define a proporção e o zoom mínimo
  const nodeBounds = (list) => {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const n of list) {
      const [x, y] = iso(...n.at);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x);
      y0 = Math.min(y0, y - (HEIGHT[n.kind] || 50) * S); y1 = Math.max(y1, y);
    }
    return [x0, y0, x1, y1];
  };
  const pad = scene.pad || [80, 70, 80, 50]; // esquerda, cima, direita, baixo
  const full = useMemo(() => {
    const [x0, y0, x1, y1] = nodeBounds(scene.nodes);
    return [x0 - pad[0], y0 - pad[1], x1 - x0 + pad[0] + pad[2], y1 - y0 + pad[1] + pad[3]];
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene]);

  // ── arrumação: rótulos e balões não podem cobrir uns aos outros nem os objetos ──
  const visKey = nodes.map((n) => n.id).join(',');
  const tagsKey = (step.tags || []).map((t) => `${t.n}:${t.t}`).join('|');
  const layout = useMemo(() => {
    const pillW = (text, size, icon) => text.length * size * 0.6 + 20 + (icon ? 14 : 0);
    const H = (n) => (HEIGHT[n.kind] || 50) * S;
    const hit = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
    const grow = (r, m) => [r[0] - m, r[1] - m, r[2] + m, r[3] + m];
    // objetos (sprites)
    const half = (n) => {
      if (n.kind === 'hub') return Math.max(86, (n.label || '').length * 8.6 + 34) / 2 + 8;
      if (n.kind === 'badge') return ((n.props?.text || n.label || '').length * 9 + 26) / 2;
      if (n.kind === 'person' || n.kind === 'robot') return 24;
      return WIDE_KIND.has(n.kind) ? 50 : 36;
    };
    const sprites = nodes.map((n) => {
      const [x, y] = iso(...n.at);
      return { id: n.id, r: [x - half(n) * S, y - H(n), x + half(n) * S, y + 12 * S] };
    });
    const placed = []; // retângulos de rótulos/balões já colocados
    const free = (r, own) => !placed.some((q) => hit(grow(r, 3), q)) && !sprites.some((sp) => hit(r, sp.r));
    const area = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
    const cost = (r, own) => placed.reduce((t, q) => t + area(grow(r, 3), q) * 3, 0)
      + sprites.reduce((t, sp) => t + area(r, sp.r) * (sp.id === own ? 2 : 1), 0);
    const place = (cx, cy, w, h, own, cands) => {
      let best = null;
      for (const [dx, dy] of cands) {
        const r = [cx + dx - w / 2, cy + dy - h / 2, cx + dx + w / 2, cy + dy + h / 2];
        if (free(r, own)) { placed.push(r); return [cx + dx, cy + dy, false]; }
        const c = cost(r, own);
        if (!best || c < best.c) best = { c, r, at: [cx + dx, cy + dy] };
      }
      placed.push(best.r);
      return [...best.at, true];
    };
    // candidatos em anéis, do mais perto para o mais longe
    const rings = (side, dys, dxs) => {
      const out = [];
      for (const dy of dys) for (const k of dxs) out.push([k * side, dy]);
      return out.sort((a, b) => Math.hypot(a[0] * 0.7, a[1]) - Math.hypot(b[0] * 0.7, b[1]));
    };
    // rótulos embaixo de cada objeto (de cima para baixo na tela)
    const labelPos = {};
    const withLabel = nodes.filter((n) => n.label && n.kind !== 'hub' && n.kind !== 'badge')
      .sort((a, b) => iso(...a.at)[1] - iso(...b.at)[1]);
    for (const n of withLabel) {
      const [x, y] = iso(...n.at);
      const w = pillW(n.label, 12.5, true);
      labelPos[n.id] = place(x, y + 38, w, 24, n.id, [[0, 0], [0, 10], [0, 20], [0, 32]]);
    }
    // balões do passo, acima do objeto; se bater, sobe ou vai para o lado
    const tagPos = (step.tags || []).map((t) => {
      const n = byId[t.n];
      if (!n || !visible.has(t.n)) return null;
      const [x, y] = iso(...n.at);
      const w = pillW(t.t, 12.5, false);
      const side = w / 2 + 30;
      // o balão fica sempre em cima do próprio objeto; se dois balões dividem o espaço, sobe
      return place(x, y - H(n) - 18, w, 24, t.n, [[0, 0], [0, -26], [0, -52], [side * 0.5, -14], [-side * 0.5, -14]]);
    });
    // limites de tudo que precisa aparecer (objetos + rótulos + balões)
    let b = [Infinity, Infinity, -Infinity, -Infinity];
    for (const r of [...sprites.map((sp) => sp.r), ...placed]) b = [Math.min(b[0], r[0]), Math.min(b[1], r[1]), Math.max(b[2], r[2]), Math.max(b[3], r[3])];
    return { labelPos, tagPos, bounds: b };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visKey, tagsKey]);

  // câmera: enquadra o que está visível, deixa livre a faixa do cartão flutuante
  // e a faixa de cima (onde ficam os indicadores)
  const target = useMemo(() => {
    const [x0, y0, x1, y1] = nodes.length ? layout.bounds : nodeBounds(scene.nodes);
    const m = 22; // respiro
    const cw = x1 - x0 + m * 2;
    const ch = y1 - y0 + m * 2;
    // no computador a proporção é a do palco; no celular, a do próprio conteúdo
    const aspect = fixedAspect || Math.min(1.6, Math.max(1.05, cw / ch));
    const reserve = panelSide ? 0.31 : 0;
    const top = reserveTop;
    // não aproxima demais: os objetos não passam de ~1,6× o tamanho normal
    let w = Math.max(cw / (1 - reserve), 640);
    let h = Math.max(ch / (1 - top), w / aspect);
    w = h * aspect;
    const cx = (x0 + x1) / 2;
    const yTop = y0 - m - h * top - ((h * (1 - top)) - ch) / 2;
    const left = panelSide === 'right' ? cx - w * (1 - reserve) / 2 : cx - w * reserve - w * (1 - reserve) / 2;
    return [left, yTop, w, h];
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [full, layout, panelSide, fixedAspect, reserveTop]);
  const box = useCamera(target);
  // área das máscaras de entrada das linhas: bem maior que qualquer enquadramento
  const maskArea = [full[0] - full[2], full[1] - full[3], full[2] * 3, full[3] * 3];

  const gridLines = useMemo(() => {
    const out = [];
    for (let k = -24; k <= 24; k++) {
      const [ax, ay] = iso(k, -24), [bx, by] = iso(k, 24);
      const [cx, cy] = iso(-24, k), [dx, dy] = iso(24, k);
      out.push(`M${ax},${ay}L${bx},${by}M${cx},${cy}L${dx},${dy}`);
    }
    return out.join('');
  }, []);

  return (
    <svg className={`scene${paused ? ' paused' : ''}`} viewBox={box.join(' ')} role="img" aria-label={`Cena: ${step.title}`}>
      <defs>
        <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" /></filter>
        {Object.entries(EDGE_COLORS).map(([k, c]) => (
          <marker key={k} id={`arr-${k}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill={c} />
          </marker>
        ))}
      </defs>
      <path d={gridLines} stroke="var(--grid)" strokeWidth={1} fill="none" />

      {/* linhas */}
      {edges.map((e) => {
        const g = edgeGeom(byId[e.a], byId[e.b], e.bend);
        const [sx, sy] = g.at(g.t0), [ex, ey] = g.at(g.t1);
        const color = EDGE_COLORS[e.style] || EDGE_COLORS.plain;
        const dash = e.style === 'dashed' ? '6 5' : e.style === 'tap' ? '2 5' : e.style === 'cut' ? '7 5' : undefined;
        const mk = `url(#arr-${EDGE_COLORS[e.style] ? e.style : 'plain'})`;
        const [mx, my] = g.at(0.5);
        const enter = diff.enterE.has(e.id);
        const d = path(g, sx, sy, ex, ey);
        const mid = `m-${e.id}-${diff.gen[`e:${e.id}`]}`;
        const delay = sec(diff.edgeDelay[e.id] || 0);
        return (
          <g key={`${e.id}:${diff.gen[`e:${e.id}`]}`}>
            {enter && (
              <mask id={mid} maskUnits="userSpaceOnUse" x={maskArea[0]} y={maskArea[1]} width={maskArea[2]} height={maskArea[3]}>
                <path className="edge-wipe" style={{ animationDelay: delay }} pathLength={1} d={d} fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" />
              </mask>
            )}
            <path
              className="edge-line"
              mask={enter ? `url(#${mid})` : undefined}
              d={d}
              fill="none"
              stroke={color}
              strokeOpacity={e.style === 'plain' || e.style === 'dashed' ? 0.6 : 0.95}
              strokeWidth={e.style === 'locked' ? 2.6 : 1.7}
              strokeDasharray={dash}
              strokeLinecap="round"
              markerEnd={e.dir === 'none' ? undefined : mk}
              markerStart={e.dir === 'both' ? mk : undefined}
            />
            {enter && e.style !== 'plain' && e.style !== 'dashed' && (
              <path className="edge-glow" style={{ animationDelay: delay }} d={d} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" />
            )}
            {e.style === 'locked' && (
              <g transform={`translate(${mx},${my})`} stroke="var(--edge)" strokeWidth={1.2}>
                <g className={enter ? 'badge-in' : undefined} style={enter ? { animationDelay: sec((diff.edgeDelay[e.id] || 0) + 0.45) } : undefined}>
                <rect x={-6.5} y={-4} width={13} height={10} rx={2} fill="#f2cf4a" />
                <path d="M-3.5,-4 v-3 a3.5,3.5 0 0 1 7,0 v3" fill="none" />
                </g>
              </g>
            )}
            {e.style === 'cut' && (
              <g transform={`translate(${mx},${my})`} stroke="#cf6236" strokeWidth={3} strokeLinecap="round">
                <path className={enter ? 'badge-in' : undefined} style={enter ? { animationDelay: sec((diff.edgeDelay[e.id] || 0) + 0.45) } : undefined} d="M-6,-6 L6,6 M6,-6 L-6,6" />
              </g>
            )}
          </g>
        );
      })}

      {/* objetos */}
      {nodes.map((n) => {
        const [x, y] = iso(...n.at);
        const st = nodeState[n.id] || 'normal';
        const tone = st === 'hit' || st === 'bad' ? 'bad' : st === 'ok' ? 'good' : n.tone;
        const enter = diff.enterN.has(n.id);
        const bump = diff.bumpN.has(n.id);
        const delay = sec(diff.nodeDelay[n.id] || 0);
        const spot = spotTone[n.id];
        return (
          <g key={`${n.id}:${diff.gen[`n:${n.id}`]}`} transform={`translate(${x},${y}) scale(${S})`}>
            <g className={`node${st === 'dim' ? ' dim' : ''}`} style={{ '--d': `${-hashDelay(n.id) * 3}s` }}>
              <g className={enter ? 'node-in' : undefined} style={enter ? { animationDelay: delay } : undefined}>
                {enter && <ellipse className="node-ripple" style={{ animationDelay: delay }} rx={34} ry={17} fill="none" stroke="var(--ink)" strokeWidth={1.5} />}
                <GroundTile kind={n.kind} tone={tone} />
                {spot && st !== 'dim' && (
                  <ellipse key={`spot-${idx}`} className="spot-ring" style={{ animationDelay: sec(diff.tagDelay) }} rx={36} ry={18} fill="none" stroke={TAG_TONES[spot][1]} strokeWidth={2.2} />
                )}
                {st === 'hit' && <ellipse className="ring-hit" rx={30} ry={15} fill="none" stroke="#cf6236" strokeWidth={2} />}
                <g key={`s${diff.gen[`s:${n.id}`] || 0}`} className={bump ? `node-bump ${st}` : undefined} style={bump ? { animationDelay: delay } : undefined}>
                  <Sprite kind={n.kind} label={n.label} {...n.props} />
                </g>
                {st === 'x' && (
                  <g transform={`translate(0,${-(HEIGHT[n.kind] || 50) / 2})`} stroke="#cf6236" strokeWidth={4} strokeLinecap="round">
                    <path className="x-draw" pathLength={1} d="M-14,-14 L14,14 M14,-14 L-14,14" />
                  </g>
                )}
              </g>
            </g>
          </g>
        );
      })}

      {/* pacotes em movimento: andam pela linha com um pulinho e deixam um rastro */}
      <g key={`flows-${idx}`} className="flows-in" style={{ animationDelay: sec(diff.flowDelay) }}>
      {flows.map((f, i) => {
        const e = edgeById[f.e];
        const g = edgeGeom(byId[e.a], byId[e.b], e.bend);
        const period = PERIOD / (f.speed || 1);
        const phase = paused ? 0.5 : ((clock + i * 430 + (f.delay || 0)) % period) / period;
        const p = f.hold != null ? f.hold : phase;
        const place = (q) => {
          const t = g.t0 + (g.t1 - g.t0) * (f.rev ? 1 - q : q);
          const [px, py] = g.at(t);
          const hop = f.hold != null || f.flat || reduced ? 0 : Math.sin(Math.PI * ((q * 3) % 1)) * 3.5;
          return [px, py - 4 - hop];
        };
        const [px, py] = place(p);
        const fade = f.hold != null ? 1 : Math.min(1, p * 7, (1 - p) * 7);
        const trail = f.hold == null && !paused && p > 0.12;
        const [tx, ty] = trail ? place(p - 0.07) : [0, 0];
        return (
          <g key={`${f.e}-${i}`}>
            {trail && (
              <g transform={`translate(${tx},${ty}) scale(.92)`} opacity={fade * 0.28}>
                <PacketIcon kind={f.k || 'plain'} text={f.text} />
              </g>
            )}
            <g transform={`translate(${px},${py})`} opacity={fade}>
              <PacketIcon kind={f.k || 'plain'} text={f.text} />
            </g>
          </g>
        );
      })}
      </g>

      {/* rótulos */}
      {nodes.map((n) => {
        if (!n.label || n.kind === 'hub' || n.kind === 'badge') return null;
        const [x, y] = iso(...n.at);
        const st = nodeState[n.id];
        return (
          <g key={`lbl-${n.id}:${diff.gen[`n:${n.id}`]}`} className="lbl" data-crowded={layout.labelPos[n.id]?.[2] || undefined} opacity={st === 'dim' ? 0.4 : 1}>
            <g className={diff.enterN.has(n.id) ? 'label-in' : undefined} style={diff.enterN.has(n.id) ? { animationDelay: sec((diff.nodeDelay[n.id] || 0) + 0.2) } : undefined}>
            <Pill x={layout.labelPos[n.id]?.[0] ?? x} y={layout.labelPos[n.id]?.[1] ?? y + 38} text={n.label} size={12.5} icon={(n.icon ?? iconForKind(n.kind)) ? <LabelIcon name={n.icon ?? iconForKind(n.kind)} /> : null} />
            </g>
          </g>
        );
      })}

      {/* balões do passo */}
      {(step.tags || []).map((t, i) => {
        if (!layout.tagPos[i]) return null;
        const [x, y] = layout.tagPos[i];
        const [fill, color] = TAG_TONES[t.tone || 'info'];
        return (
          <g key={`${idx}-tag-${i}`} className="tag-in" data-crowded={layout.tagPos[i][2] || undefined} style={{ animationDelay: sec(diff.tagDelay + i * 0.15) }}>
            <Pill
              x={x}
              y={y}
              size={12.5}
              text={t.t}
              fill={fill}
              color={color}
              stroke={color}
              bold={700}
            />
          </g>
        );
      })}
    </svg>
  );
}
