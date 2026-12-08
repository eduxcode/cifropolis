// Ilustrações isométricas desenhadas em código (nenhuma imagem externa).
// Cada sprite é desenhado com a origem no centro do ladrilho, no chão (y cresce para baixo).
// As animações são classes CSS (veja .anim-* em styles.css): leves e pausáveis.
import { Box, SW, p3, pts } from './iso.jsx';

export const COLORS = {
  teal: '#2f9e8f',
  blue: '#4a7fc1',
  violet: '#8a6cc9',
  rust: '#d0683a',
  ink: '#4a4640',
  pink: '#d46a8f',
  amber: '#e0a43a',
  green: '#5aa05a',
  red: '#e05a4a',
  yellow: '#f2cf4a',
  navy: '#34405a',
  gray: '#8b939e',
};
const SKINS = { light: '#f3cba5', tan: '#dca57c', brown: '#a8714d', dark: '#714630' };
const HAIRS = { black: '#2b211b', brown: '#5a3a26', blond: '#d9a94e', red: '#a8432a', gray: '#a9a39a', white: '#e9e4dc' };
const EDGE = 'var(--edge)';

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c) => Math.max(0, Math.min(255, Math.round(c + (amt < 0 ? c * amt : (255 - c) * amt))));
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}
const col = (c, fallback) => COLORS[c] || c || fallback;

/* ── pessoas ─────────────────────────────────────────── */
// props: color (roupa e pedestal), hair (short|long|bun|curly|bald|ponytail), hairColor, skin,
//        acc (headset|hood|mask|tie|glasses|cap|crown|helmet), item (phone|laptop|card|cup|money)
function Person({ color = 'teal', hair = 'short', hairColor = 'brown', skin = 'light', acc, item }) {
  const c = col(color, COLORS.teal);
  const dark = shade(c, -0.32), darker = shade(c, -0.5);
  const sk = SKINS[skin] || skin;
  const hc = HAIRS[hairColor] || hairColor;
  const hood = acc === 'hood';
  const hx = 0, hy = -66; // centro da cabeça
  return (
    <g className="anim-bob" stroke={EDGE} strokeWidth={SW} strokeLinejoin="round" strokeLinecap="round">
      {/* pedestal */}
      <path d="M-15,-7 L-15,-1 A15,7.5 0 0 0 15,-1 L15,-7 Z" fill={darker} />
      <ellipse cx={0} cy={-7} rx={15} ry={7.5} fill={dark} />
      {/* cabelo comprido atrás */}
      {(hair === 'long' || hair === 'ponytail') && !hood && (
        <path d={hair === 'long' ? 'M-11,-68 C-13,-56 -12,-48 -9,-44 L9,-44 C12,-48 13,-56 11,-68 Z' : 'M8,-70 C16,-66 15,-55 11,-50 C10,-56 9,-61 6,-64 Z'} fill={hc} />
      )}
      {/* pernas */}
      <path d="M-6.5,-31 L-6,-10 L-1.2,-10 L-0.8,-31 Z" fill="#33384a" />
      <path d="M0.8,-31 L1.2,-10 L6,-10 L6.5,-31 Z" fill="#2a2f3e" />
      <path d="M-7.5,-10.5 h7 v2.5 a2,2 0 0 1 -2,2 h-5 z M0.5,-10.5 h7 v2.5 a2,2 0 0 1 -2,2 h-5 z" fill="#1f1c19" />
      {/* tronco */}
      <path d="M-11,-50 C-11,-55 -6,-56 0,-56 C6,-56 11,-55 11,-50 L10,-31 C6,-29 -6,-29 -10,-31 Z" fill={hood ? '#3b3743' : c} />
      {/* braços */}
      <path d="M-11,-51 C-15,-48 -15,-40 -14,-34 L-10.5,-34 L-10,-46 Z" fill={hood ? '#322e39' : dark} />
      <path d="M11,-51 C15,-48 15,-40 14,-34 L10.5,-34 L10,-46 Z" fill={hood ? '#322e39' : dark} />
      <circle cx={-12.3} cy={-33} r={2.6} fill={sk} />
      {!item && <circle cx={12.3} cy={-33} r={2.6} fill={sk} />}
      {acc === 'tie' && <path d="M-1.6,-55 L1.6,-55 L2.6,-42 L0,-38.5 L-2.6,-42 Z" fill="#c9493a" />}
      {!hood && <path d="M-4,-56 L0,-51 L4,-56" fill="none" stroke={dark} strokeWidth={1.2} />}
      {/* pescoço e cabeça */}
      <rect x={-2.6} y={-59} width={5.2} height={4} fill={shade(sk, -0.12)} stroke="none" />
      <circle cx={hx} cy={hy} r={10.5} fill={sk} />
      {/* rosto */}
      <g stroke="none" fill="#2a211c">
        <ellipse cx={-3.6} cy={hy + 1} rx={1.2} ry={1.5} />
        <ellipse cx={3.6} cy={hy + 1} rx={1.2} ry={1.5} />
      </g>
      <path d={`M-2,${hy + 5} q2,1.6 4,0`} fill="none" stroke="#7a4a35" strokeWidth={1} />
      <circle cx={-6.4} cy={hy + 4} r={1.6} fill="#ee9b8b" stroke="none" opacity={0.55} />
      <circle cx={6.4} cy={hy + 4} r={1.6} fill="#ee9b8b" stroke="none" opacity={0.55} />
      {/* cabelo */}
      {!hood && hair !== 'bald' && <Hair kind={hair} color={hc} hy={hy} />}
      {hood && (
        <path d="M-13,-60 C-14,-77 -7,-81 0,-81 C7,-81 14,-77 13,-60 L10,-55 C11,-62 9,-74 0,-74 C-9,-74 -11,-62 -10,-55 Z" fill="#3b3743" />
      )}
      {acc === 'glasses' && (
        <g fill="rgba(255,255,255,.35)" strokeWidth={1.1}>
          <circle cx={-3.8} cy={hy + 1} r={3} />
          <circle cx={3.8} cy={hy + 1} r={3} />
          <path d={`M-0.8,${hy + 1} h1.6`} />
        </g>
      )}
      {acc === 'mask' && <rect x={-9.5} y={hy - 2.2} width={19} height={5.4} rx={2.4} fill="#1f1c19" />}
      {acc === 'headset' && (
        <g>
          <path d={`M-10.5,${hy - 1} A10.8,11.5 0 0 1 10.5,${hy - 1}`} fill="none" strokeWidth={2.6} />
          <rect x={-13.5} y={hy - 4} width={5} height={8.5} rx={2.2} fill="#2d2a26" />
          <rect x={8.5} y={hy - 4} width={5} height={8.5} rx={2.2} fill="#2d2a26" />
          <path d={`M-11,${hy + 4} q1,6 7,6.5`} fill="none" strokeWidth={1.2} />
        </g>
      )}
      {acc === 'cap' && (
        <g>
          <path d={`M-10.5,${hy - 3} C-10,${hy - 14} 10,${hy - 14} 10.5,${hy - 3} Z`} fill={c} />
          <path d={`M-2,${hy - 4} L15,${hy - 3} L13,${hy} L-2,${hy - 1} Z`} fill={dark} />
        </g>
      )}
      {acc === 'helmet' && <path d={`M-11.5,${hy - 1} C-11,${hy - 16} 11,${hy - 16} 11.5,${hy - 1} Z`} fill="#f2cf4a" />}
      {acc === 'crown' && <path d={`M-7,${hy - 9} l2,-7 l3,4 l2,-6 l2,6 l3,-4 l2,7 z`} fill="#f2cf4a" />}
      {/* objeto na mão */}
      {item === 'phone' && (
        <g>
          <rect x={10} y={-40} width={6.5} height={11} rx={1.5} fill="#2b2824" />
          <rect x={11.2} y={-38.6} width={4.1} height={7.6} rx={0.8} fill="#8fd0e8" strokeWidth={0.6} />
          <circle cx={12.3} cy={-33} r={2.6} fill={sk} />
        </g>
      )}
      {item === 'card' && (
        <g>
          <rect x={9} y={-39} width={12} height={8} rx={1.3} fill="#4a7fc1" />
          <rect x={10.5} y={-37.2} width={3} height={2.4} rx={0.5} fill="#f2cf4a" strokeWidth={0.6} />
          <circle cx={12.3} cy={-33} r={2.6} fill={sk} />
        </g>
      )}
      {item === 'cup' && (
        <g>
          <path d="M9.5,-40 h7 l-1,8 h-5 z" fill="#fff6e8" />
          <circle cx={12.3} cy={-33} r={2.6} fill={sk} />
        </g>
      )}
      {item === 'money' && (
        <g>
          <rect x={8} y={-38} width={13} height={7} rx={1} fill="#8fc77f" />
          <circle cx={14.5} cy={-34.5} r={1.8} fill="none" strokeWidth={0.8} />
          <circle cx={12.3} cy={-33} r={2.6} fill={sk} />
        </g>
      )}
      {item === 'laptop' && (
        <g>
          <path d="M3,-37 l14,-5 l2,9 l-14,5 z" fill="#3a3f48" />
          <path d="M5,-36 l11,-4 l1.4,6.6 l-11,4 z" fill="#bcd6f0" strokeWidth={0.7} />
        </g>
      )}
    </g>
  );
}

function Hair({ kind, color, hy }) {
  const top = `M-10.8,${hy - 1} C-11.5,${hy - 14} -4,${hy - 15.5} 1,${hy - 14.5} C7,${hy - 15} 11.5,${hy - 11} 10.8,${hy - 1} C8,${hy - 6} 3,${hy - 8} -2,${hy - 7} C-5,${hy - 6.5} -8,${hy - 4} -10.8,${hy - 1} Z`;
  if (kind === 'curly') {
    const bumps = [-9, -5, -1, 3, 7, 9.5].map((x, i) => <circle key={i} cx={x} cy={hy - 9 - (i % 2) * 2.5} r={4.6} fill={color} />);
    return <g>{bumps}<circle cx={-10} cy={hy - 2} r={3.4} fill={color} /><circle cx={10} cy={hy - 2} r={3.4} fill={color} /></g>;
  }
  if (kind === 'bun') {
    return <g><circle cx={0} cy={hy - 14} r={5.5} fill={color} /><path d={top} fill={color} /></g>;
  }
  if (kind === 'long') {
    return <path d={`M-11,${hy + 6} C-13,${hy - 12} -5,${hy - 15.5} 1,${hy - 14.5} C8,${hy - 15} 13,${hy - 10} 11,${hy + 6} C10,${hy - 2} 8,${hy - 7} 2,${hy - 8} C-4,${hy - 8} -9,${hy - 4} -11,${hy + 6} Z`} fill={color} />;
  }
  return <path d={top} fill={color} />;
}

/* ── comunicações ────────────────────────────────────── */
function Tower({ active }) {
  const lat = [];
  for (let k = 0; k < 7; k++) {
    const y0 = -6 - k * 10.5, y1 = y0 - 10.5;
    const w0 = 11 - k * 1.25, w1 = 11 - (k + 1) * 1.25;
    lat.push(<path key={k} d={`M${-w0},${y0} L${w1},${y1} M${w0},${y0} L${-w1},${y1} M${-w1},${y1} L${w1},${y1}`} />);
  }
  return (
    <g>
      <Box w={0.9} d={0.9} h={6} top="#e8e0d3" left="#d2c7b6" right="#bcb09d" />
      <g stroke="#56606e" strokeWidth={1.3} fill="none" strokeLinecap="round">
        <path d="M-11,-6 L-2.2,-80 M11,-6 L2.2,-80" stroke={EDGE} strokeWidth={2} />
        {lat}
        <path d="M0,-80 L0,-96" stroke={EDGE} strokeWidth={2} />
      </g>
      <g stroke={EDGE} strokeWidth={1.1}>
        <rect x={-9} y={-90} width={4.4} height={12} rx={1.4} fill="#f4efe6" />
        <rect x={4.6} y={-90} width={4.4} height={12} rx={1.4} fill="#f4efe6" />
        <rect x={-2.2} y={-93} width={4.4} height={12} rx={1.4} fill="#e8e1d6" />
      </g>
      <circle className="anim-blink" cx={0} cy={-98} r={2.6} fill="#e5483a" stroke={EDGE} strokeWidth={1} />
      {active !== false && (
        <g className="waves" fill="none" stroke={COLORS.teal} strokeWidth={1.8} strokeLinecap="round">
          <path d="M-13,-98 A14,14 0 0 1 -13,-76 M13,-98 A14,14 0 0 0 13,-76" />
          <path d="M-20,-103 A22,22 0 0 1 -20,-71 M20,-103 A22,22 0 0 0 20,-71" />
        </g>
      )}
    </g>
  );
}

function Router({ active }) {
  return (
    <g>
      <Box w={0.9} d={0.55} h={9} top="#f4efe6" left="#ddd4c6" right="#c7bcab" />
      {[0, 1, 2, 3].map((i) => {
        const [x, y] = p3(-0.3 + i * 0.18, 0.275, 4.5);
        return <circle key={i} className={i % 2 ? 'anim-blink' : 'anim-blink2'} cx={x} cy={y} r={1.5} fill="#6fd07a" stroke="none" />;
      })}
      <g stroke={EDGE} strokeWidth={2} strokeLinecap="round">
        {(() => { const [ax, ay] = p3(-0.35, -0.2, 9); const [bx, by] = p3(0.35, -0.2, 9); return <path d={`M${ax},${ay} l-4,-22 M${bx},${by} l4,-22`} />; })()}
      </g>
      {active !== false && (
        <g className="waves" fill="none" stroke={COLORS.blue} strokeWidth={1.8} strokeLinecap="round" transform="translate(0,-26)">
          <path d="M-7,-2 A9,9 0 0 1 7,-2" />
          <path d="M-13,-7 A16,16 0 0 1 13,-7" />
          <path d="M-19,-12 A24,24 0 0 1 19,-12" />
        </g>
      )}
    </g>
  );
}

function Satellite() {
  return (
    <g className="anim-float">
      <g transform="translate(0,-74)" stroke={EDGE} strokeWidth={1.2} strokeLinejoin="round">
        <g fill="#3567b0">
          <polygon points="-9,-1 -44,13 -36,22 -8,8" />
          <polygon points="9,-3 44,-17 36,-8 9,5" />
        </g>
        <g stroke="#9bb8e0" strokeWidth={0.7}>
          <path d="M-18,9.5 l7,-2.8 M-27,13 l7,-2.8 M-35,16.5 l7,-2.8 M18,-6.5 l7,-2.8 M27,-10 l7,-2.8" />
        </g>
        <path d="M-8,-9 L8,-13 L12,-3 L12,7 L-4,11 L-8,3 Z" fill="#e0a43a" />
        <path d="M-8,-9 L8,-13 L12,-3 L-4,1 Z" fill="#f2c867" />
        <path d="M-4,1 L-4,11" fill="none" />
        <path d="M2,-12 C2,-22 12,-24 14,-18 Z" fill="#f4efe6" />
      </g>
    </g>
  );
}

function Dish() {
  return (
    <g stroke={EDGE} strokeWidth={SW} strokeLinejoin="round">
      <Box w={0.7} d={0.7} h={8} top="#e8e0d3" left="#d2c7b6" right="#bcb09d" />
      <path d="M-3,-8 L-2,-30 L2,-30 L3,-8 Z" fill="#cfc6b8" />
      <path d="M-22,-46 C-20,-22 14,-14 24,-32 C10,-30 -12,-38 -22,-46 Z" fill="#f4efe6" />
      <path d="M1,-33 L10,-48" />
      <circle cx={10} cy={-48} r={2.2} fill="#e0a43a" />
    </g>
  );
}

function Cable() {
  // cabo submarino: um carretel/boia
  return (
    <g stroke={EDGE} strokeWidth={SW}>
      <ellipse cx={0} cy={-2} rx={26} ry={12} fill="#9cc6e0" opacity={0.6} />
      <path d="M-14,-24 L-14,-6 A14,6 0 0 0 14,-6 L14,-24" fill="#e0a43a" />
      <ellipse cx={0} cy={-24} rx={14} ry={6} fill="#f2c867" />
      <ellipse cx={0} cy={-24} rx={5} ry={2.2} fill="#3a3631" />
    </g>
  );
}

/* ── servidores e computadores ───────────────────────── */
function Servers({ n = 3 }) {
  const racks = n === 1 ? [0] : [-0.44, 0, 0.44];
  return (
    <g>
      {racks.map((ox, i) => (
        <g key={i}>
          <Box x={ox} y={-ox * 0.3} w={0.4} d={0.66} h={62 - i * 3} top="#4b5566" left="#2f3744" right="#222a35" />
          {[0, 1, 2, 3, 4, 5].map((r) => {
            const [lx, ly] = p3(ox - 0.18, -ox * 0.3 + 0.33, 7 + r * 8.8);
            return (
              <g key={r}>
                <path d={`M${lx + 3},${ly + 1.5} l${0.26 * 34},${0.26 * 17}`} stroke="#4f5b6e" strokeWidth={1.4} />
                <circle className={(r + i) % 3 === 0 ? 'anim-blink' : (r + i) % 3 === 1 ? 'anim-blink2' : undefined} cx={lx + 0.5} cy={ly} r={1.5} fill="#7fe08a" />
              </g>
            );
          })}
        </g>
      ))}
    </g>
  );
}

function Laptop({ screen = '#bcd6f0', code }) {
  return (
    <g>
      <Box w={1} d={0.68} h={3} top="#d5dae2" left="#aab2bf" right="#959eac" />
      <g stroke={EDGE} strokeWidth={SW} strokeLinejoin="round">
        <polygon points={pts([[-0.5, -0.34, 3], [0.5, -0.34, 3], [0.5, -0.4, 38], [-0.5, -0.4, 38]])} fill="#3a3f48" />
        <polygon points={pts([[-0.43, -0.33, 7], [0.43, -0.33, 7], [0.43, -0.38, 34], [-0.43, -0.38, 34]])} fill={code ? '#1d2430' : screen} strokeWidth={0.8} />
      </g>
      {code && (
        <g stroke="#7fe08a" strokeWidth={1.6} strokeLinecap="round">
          {[0, 1, 2, 3].map((r) => {
            const [x, y] = p3(-0.36, -0.36, 28 - r * 5.5);
            return <path key={r} className={r === 3 ? 'anim-blink' : undefined} d={`M${x},${y} l${(10 + (r * 7) % 13)},${-(10 + (r * 7) % 13) / 2}`} />;
          })}
        </g>
      )}
    </g>
  );
}

function Phone({ screen = '#8fd0e8' }) {
  const s = pts([[-0.22, 0.07, 8], [0.22, 0.07, 8], [0.22, 0.07, 48], [-0.22, 0.07, 48]]);
  const [nx, ny] = p3(0, 0.07, 52);
  return (
    <g>
      <Box w={0.54} d={0.12} h={56} top="#3a3631" left="#2b2824" right="#1f1d1a" />
      <polygon points={s} fill={screen} stroke={EDGE} strokeWidth={1} />
      <g stroke="#ffffff" strokeOpacity={0.7} strokeWidth={1.4} strokeLinecap="round">
        {[0, 1, 2].map((r) => { const [x, y] = p3(-0.15, 0.07, 40 - r * 7); return <path key={r} d={`M${x},${y} l${r === 2 ? 6 : 10},${r === 2 ? -3 : -5}`} />; })}
      </g>
      <circle cx={nx} cy={ny} r={1.3} fill="#1f1d1a" />
    </g>
  );
}

function Terminal() {
  // maquininha de cartão
  const keys = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
    const [x, y] = p3(-0.12 + c * 0.11, -0.05 + r * 0.1, 22.5);
    keys.push(<ellipse key={`${r}${c}`} cx={x} cy={y} rx={2.6} ry={1.5} fill={r === 3 && c === 2 ? '#7fc278' : r === 3 && c === 0 ? '#e5786a' : '#f4efe6'} stroke={EDGE} strokeWidth={0.6} />);
  }
  return (
    <g>
      <Box w={0.62} d={0.9} h={22} top="#3c4655" left="#2e3644" right="#232a35" />
      <polygon points={pts([[-0.2, -0.38, 22.2], [0.2, -0.38, 22.2], [0.2, -0.16, 22.2], [-0.2, -0.16, 22.2]])} fill="#a6e3c0" stroke={EDGE} strokeWidth={0.8} />
      {keys}
      <g stroke={EDGE} strokeWidth={1}>
        <polygon points={pts([[-0.18, -0.44, 22], [0.18, -0.44, 22], [0.18, -0.44, 44], [-0.18, -0.44, 44]])} fill="#3f78c8" />
        <polygon points={pts([[-0.12, -0.44, 36], [-0.03, -0.44, 36], [-0.03, -0.44, 40], [-0.12, -0.44, 40]])} fill="#f2cf4a" strokeWidth={0.6} />
      </g>
    </g>
  );
}

function Atm() {
  return (
    <g>
      <Box w={0.8} d={0.7} h={58} top="#d9dee5" left="#b8c0cc" right="#9aa4b2" />
      <polygon points={pts([[-0.3, 0.35, 34], [0.3, 0.35, 34], [0.3, 0.35, 48], [-0.3, 0.35, 48]])} fill="#1d2430" stroke={EDGE} strokeWidth={1} />
      <polygon points={pts([[-0.24, 0.35, 37], [0.24, 0.35, 37], [0.24, 0.35, 45], [-0.24, 0.35, 45]])} fill="#8fd0e8" strokeWidth={0} />
      <polygon points={pts([[-0.25, 0.35, 16], [0.25, 0.35, 16], [0.25, 0.35, 20], [-0.25, 0.35, 20]])} fill="#3a3631" stroke={EDGE} strokeWidth={1} />
      <polygon points={pts([[-0.2, 0.35, 26], [0.05, 0.35, 26], [0.05, 0.35, 30], [-0.2, 0.35, 30]])} fill="#f2cf4a" stroke={EDGE} strokeWidth={0.8} />
    </g>
  );
}

function Miner() {
  const fans = [[-0.12, 16], [0.22, 16]].map(([fx, fz], i) => {
    const [cx, cy] = p3(fx, 0.45, fz);
    return (
      <g key={i} transform={`translate(${cx},${cy})`}>
        <ellipse rx={8} ry={8.5} fill="#1b2029" stroke="#566174" strokeWidth={1} />
        <g className="anim-spin" stroke="#aab4c4" strokeWidth={2} strokeLinecap="round">
          <path d="M0,0 L5,-4 M0,0 L-5,4 M0,0 L4,5 M0,0 L-4,-5" />
        </g>
      </g>
    );
  });
  const [lx, ly] = p3(-0.45, 0.45, 26);
  return (
    <g>
      <Box w={1.05} d={0.9} h={32} top="#3b4556" left="#2a3240" right="#1f2632" />
      {fans}
      <circle className="anim-blink" cx={lx + 4} cy={ly + 2} r={1.6} fill="#7fe08a" />
      <circle cx={lx + 9} cy={ly + 4.5} r={1.6} fill="#f2a53a" />
    </g>
  );
}

function Robot({ color = '#8fb7e0' }) {
  const dark = shade(color, -0.3);
  return (
    <g className="anim-bob" stroke={EDGE} strokeWidth={SW} strokeLinejoin="round">
      <path d="M-15,-7 L-15,-1 A15,7.5 0 0 0 15,-1 L15,-7 Z" fill="#6d7686" />
      <ellipse cx={0} cy={-7} rx={15} ry={7.5} fill="#8b939e" />
      <rect x={-10} y={-40} width={20} height={28} rx={5} fill={color} />
      <rect x={-5} y={-32} width={10} height={8} rx={2} fill="#1d2430" />
      <circle className="anim-blink" cx={0} cy={-28} r={1.8} fill="#7fe08a" stroke="none" />
      <path d="M-10,-36 L-16,-24 M10,-36 L16,-24" strokeWidth={3} stroke={dark} strokeLinecap="round" />
      <rect x={-12} y={-64} width={24} height={20} rx={7} fill={color} />
      <rect x={-8.5} y={-59} width={17} height={10} rx={4} fill="#1d2430" />
      <circle className="anim-blink2" cx={-3.8} cy={-54} r={2} fill="#7fd6f2" stroke="none" />
      <circle className="anim-blink2" cx={3.8} cy={-54} r={2} fill="#7fd6f2" stroke="none" />
      <path d="M0,-64 L0,-71" />
      <circle cx={0} cy={-73} r={2.6} fill="#f2cf4a" />
    </g>
  );
}

function Quantum() {
  // computador quântico: o "lustre" de placas douradas dentro do criostato
  const tiers = [[0, 24, 16], [1, 18, 13], [2, 13, 10], [3, 9, 8]];
  return (
    <g stroke={EDGE} strokeWidth={SW}>
      <path d="M-5,-104 L-5,-94 M5,-104 L5,-94" />
      {tiers.map(([i, rx, gap]) => {
        const y = -94 + i * 19;
        return (
          <g key={i}>
            <ellipse cx={0} cy={y} rx={rx} ry={rx * 0.42} fill="#f2c867" />
            <path d={`M${-rx * 0.6},${y + 2} L${-rx * 0.55},${y + gap + 4} M${rx * 0.6},${y + 2} L${rx * 0.55},${y + gap + 4} M0,${y + rx * 0.42} L0,${y + gap + 6}`} stroke="#c58f2a" strokeWidth={1.6} />
          </g>
        );
      })}
      <path d="M-3,-28 L-2,-12 L2,-12 L3,-28 Z" fill="#c58f2a" />
      <ellipse className="anim-glow" cx={0} cy={-12} rx={6} ry={3} fill="#9ad8ff" />
      <path d="M-28,-2 A28,11 0 0 0 28,-2 L28,-6 A28,11 0 0 0 -28,-6 Z" fill="#cfd5de" />
      <ellipse cx={0} cy={-6} rx={28} ry={11} fill="#e6eaef" />
    </g>
  );
}

function Chip({ label = 'CPU' }) {
  const pins = [];
  for (let i = 0; i < 4; i++) {
    const t = -0.3 + i * 0.2;
    const [ax, ay] = p3(t, 0.5, 5); const [bx, by] = p3(t, 0.62, 2);
    const [cx, cy] = p3(0.5, t, 5); const [dx, dy] = p3(0.62, t, 2);
    pins.push(<path key={i} d={`M${ax},${ay} L${bx},${by} M${cx},${cy} L${dx},${dy}`} />);
  }
  return (
    <g>
      <g stroke="#b59a5a" strokeWidth={2}>{pins}</g>
      <Box w={1} d={1} h={8} top="#3a4150" left="#2a303c" right="#1f242e" />
      <Box w={0.55} d={0.55} h={2} z={8} top="#c8cfd9" left="#a3abb8" right="#8a93a2" />
      {(() => { const [x, y] = p3(0, 0, 10); return <text x={x} y={y + 3} textAnchor="middle" fontSize={8} fontWeight={800} fill="#1d1b18" stroke="none">{label}</text>; })()}
    </g>
  );
}

/* ── prédios ─────────────────────────────────────────── */
function Bank({ tint = '#ece2d0' }) {
  const wall = shade(tint, -0.12), wall2 = shade(tint, -0.25);
  const cols = [-0.56, -0.28, 0, 0.28, 0.56];
  return (
    <g>
      <Box w={1.8} d={1.4} h={5} top={shade(tint, 0.2)} left={wall} right={wall2} />
      <Box w={1.65} d={1.25} h={4} z={5} top={tint} left={wall} right={wall2} />
      <Box y={-0.12} w={1.4} d={0.85} h={32} z={9} top={tint} left={shade(tint, -0.32)} right={shade(tint, -0.42)} />
      {cols.map((cx) => (
        <Box key={cx} x={cx} y={0.46} w={0.13} d={0.13} h={32} z={9} top={tint} left={shade(tint, 0.15)} right={wall} />
      ))}
      <Box w={1.75} d={1.32} h={6} z={41} top={tint} left={wall} right={wall2} />
      <g stroke={EDGE} strokeWidth={SW} strokeLinejoin="round">
        <polygon points={pts([[0, -0.66, 66], [0.875, -0.66, 47], [0.875, 0.66, 47], [0, 0.66, 66]])} fill={wall2} />
        <polygon points={pts([[-0.875, 0.66, 47], [0.875, 0.66, 47], [0, 0.66, 66]])} fill={shade(tint, 0.1)} />
      </g>
      {(() => { const [x, y] = p3(0, 0.66, 54); return <g><circle cx={x} cy={y} r={4.2} fill="#f2c14a" stroke={EDGE} strokeWidth={1} /><text x={x} y={y + 2.6} textAnchor="middle" fontSize={6.5} fontWeight={900} fill="#5a3d08">$</text></g>; })()}
    </g>
  );
}

function House({ color = '#efd2aa', roof = '#c9674a' }) {
  return (
    <g>
      <Box w={1.1} d={1} h={30} top={color} left={shade(color, -0.12)} right={shade(color, -0.25)} />
      <g stroke={EDGE} strokeWidth={SW} strokeLinejoin="round">
        <polygon points={pts([[-0.62, 0, 50], [0.62, 0, 50], [0.62, 0.6, 29], [-0.62, 0.6, 29]])} fill={roof} />
        <polygon points={pts([[0.55, -0.5, 30], [0.55, 0.5, 30], [0.55, 0, 49]])} fill={shade(color, -0.3)} />
        <polygon points={pts([[-0.62, 0, 50], [0.62, 0, 50], [0.62, -0.6, 29], [-0.62, -0.6, 29]])} fill={shade(roof, 0.15)} opacity={0} />
      </g>
      <polygon points={pts([[-0.2, 0.5, 0], [0.08, 0.5, 0], [0.08, 0.5, 16], [-0.2, 0.5, 16]])} fill="#7a5236" stroke={EDGE} strokeWidth={1} />
      <polygon points={pts([[0.55, -0.25, 12], [0.55, 0.05, 12], [0.55, 0.05, 22], [0.55, -0.25, 22]])} fill="#cfe8f5" stroke={EDGE} strokeWidth={1} />
    </g>
  );
}

function Shop({ color = '#dce9f4', awning = '#e05a4a', sign }) {
  return (
    <g>
      <Box w={1.3} d={1} h={34} top={color} left={shade(color, -0.1)} right={shade(color, -0.22)} />
      <polygon points={pts([[-0.5, 0.5, 2], [0.35, 0.5, 2], [0.35, 0.5, 20], [-0.5, 0.5, 20]])} fill="#bfe1f2" stroke={EDGE} strokeWidth={1} />
      <polygon points={pts([[0.42, 0.5, 0], [0.6, 0.5, 0], [0.6, 0.5, 18], [0.42, 0.5, 18]])} fill="#7a5236" stroke={EDGE} strokeWidth={1} />
      {[-0.65, -0.39, -0.13, 0.13, 0.39].map((ax, i) => (
        <polygon key={i} points={pts([[ax, 0.5, 28], [ax + 0.26, 0.5, 28], [ax + 0.26, 0.8, 21], [ax, 0.8, 21]])} fill={i % 2 ? '#fff6e8' : awning} stroke={EDGE} strokeWidth={1} />
      ))}
      {sign && (() => { const [x, y] = p3(0, 0.5, 31); return <text x={x} y={y} textAnchor="middle" fontSize={7.5} fontWeight={800} fill="#1d1b18" transform={`skewY(26.5) translate(0,${-x * 0.5})`}>{sign}</text>; })()}
    </g>
  );
}

function Office({ color = '#c9d6e4', floors = 5 }) {
  const h = floors * 14 + 6;
  const wins = [];
  for (let f = 0; f < floors; f++) for (let k = 0; k < 3; k++) {
    const z = 8 + f * 14;
    wins.push(<polygon key={`l${f}${k}`} points={pts([[-0.42 + k * 0.3, 0.5, z], [-0.24 + k * 0.3, 0.5, z], [-0.24 + k * 0.3, 0.5, z + 8], [-0.42 + k * 0.3, 0.5, z + 8]])} fill={(f + k) % 4 === 0 ? '#ffe9a8' : '#a9cde6'} />);
    wins.push(<polygon key={`r${f}${k}`} points={pts([[0.5, -0.42 + k * 0.3, z], [0.5, -0.24 + k * 0.3, z], [0.5, -0.24 + k * 0.3, z + 8], [0.5, -0.42 + k * 0.3, z + 8]])} fill={(f + k) % 3 === 0 ? '#ffe9a8' : '#8fb6d2'} />);
  }
  return (
    <g>
      <Box w={1} d={1} h={h} top={shade(color, 0.2)} left={color} right={shade(color, -0.2)} />
      <g stroke={EDGE} strokeWidth={0.8}>{wins}</g>
    </g>
  );
}

function Factory() {
  // usina: torre de resfriamento com vapor + prédio + chaminé
  return (
    <g stroke={EDGE} strokeWidth={SW} strokeLinejoin="round">
      <Box x={0.38} y={0.1} w={1} d={0.8} h={22} top="#f1ebe1" left="#d9d0c2" right="#c2b7a6" />
      {[0, 1, 2].map((i) => { const [x, y] = p3(0.88, -0.1 + i * 0.25, 10); return <polygon key={i} points={`${x},${y} ${x + 4},${y - 2} ${x + 4},${y + 4} ${x},${y + 6}`} fill="#f2cf4a" strokeWidth={0.8} />; })}
      <Box x={0.55} y={-0.22} w={0.26} d={0.26} h={58} top="#d8cfc2" left="#c2b8a9" right="#a99e8d" />
      <g transform="translate(-26,4)">
        <path d="M-17,-2 C-12,-22 -12,-40 -16,-58 L16,-58 C12,-40 12,-22 17,-2 Z" fill="#e0dbd3" />
        <path d="M-17,-2 A17,6 0 0 0 17,-2" fill="#cfc8bd" />
        <ellipse cx={0} cy={-58} rx={16} ry={5.5} fill="#bdb5a9" />
        <g className="anim-steam" fill="#ffffff" stroke="var(--line-strong)" strokeWidth={1}>
          <circle cx={-4} cy={-66} r={7} />
          <circle cx={5} cy={-70} r={8} />
          <circle cx={0} cy={-80} r={6} />
        </g>
      </g>
    </g>
  );
}

function Pylon() {
  return (
    <g stroke={EDGE} strokeWidth={1.6} fill="none" strokeLinecap="round">
      <path d="M-12,-2 L-3,-80 L3,-80 L12,-2 M-9,-28 L9,-28 M-6,-54 L6,-54 M-12,-2 L6,-54 M12,-2 L-6,-54 M-9,-28 L3,-80 M9,-28 L-3,-80" />
      <path d="M-22,-66 L22,-66 M-16,-80 L16,-80" strokeWidth={2.2} />
      {[-22, 22, -16, 16].map((x, i) => <circle key={i} cx={x} cy={i < 2 ? -63 : -77} r={2} fill="#4a7fc1" />)}
    </g>
  );
}

function Db({ color = '#dce9f4', text }) {
  return (
    <g stroke={EDGE} strokeWidth={SW}>
      <path d="M-24,-48 L-24,0 A24,10 0 0 0 24,0 L24,-48" fill={shade(color, -0.14)} />
      <path d="M-24,-32 A24,10 0 0 0 24,-32 M-24,-16 A24,10 0 0 0 24,-16" fill="none" />
      <ellipse cx={0} cy={-48} rx={24} ry={10} fill={color} />
      {text && <text x={0} y={-45} textAnchor="middle" fontSize={9.5} fontWeight={800} fill="#1d1b18" stroke="none">{text}</text>}
    </g>
  );
}

function Cloud() {
  return (
    <g className="anim-float" stroke={EDGE} strokeWidth={SW} fill="#f4f7fb">
      <path d="M-34,-24 C-46,-24 -46,-42 -32,-42 C-32,-58 -9,-62 -2,-48 C5,-62 30,-60 28,-42 C42,-42 44,-24 30,-24 Z" />
    </g>
  );
}

function Hub({ label = '', icon = 'net', color = '#f6efe4' }) {
  const w = Math.max(86, label.length * 8.6 + 34);
  const h = 52, k = 14, d = 7;
  const path = (dx, dy) => `M${-w / 2 + k + dx},${-h / 2 + dy} h${w - 2 * k} l${k},${h / 2} l${-k},${h / 2} h${-(w - 2 * k)} l${-k},${-h / 2} Z`;
  return (
    <g transform="translate(0,-30)">
      <path d={path(0, d)} fill="var(--ink)" opacity={0.85} />
      <path d={path(0, d / 2)} fill={shade('#e4d8c6', -0.1)} stroke={EDGE} strokeWidth={1.5} />
      <path d={path(0, 0)} fill={color} stroke={EDGE} strokeWidth={1.5} />
      <g transform="translate(0,-10)"><LabelIcon name={icon} size={1.1} /></g>
      <text x={0} y={13} textAnchor="middle" fontSize={13} fontWeight={800} fill="#1d1b18">{label}</text>
    </g>
  );
}

function Bucket({ color = '#f2cf4a' }) {
  return (
    <g stroke={EDGE} strokeWidth={SW}>
      <path d="M-17,-28 L-13,0 A13,5 0 0 0 13,0 L17,-28" fill="#dcd6cc" />
      <ellipse cx={0} cy={-28} rx={17} ry={7} fill="#cfc8bd" />
      <ellipse cx={0} cy={-27} rx={14} ry={5.5} fill={color} />
      <path d="M-17,-28 C-16,-50 16,-50 17,-28" fill="none" strokeWidth={1.4} />
    </g>
  );
}

function Safe() {
  const [cx, cy] = p3(0, 0.45, 20);
  return (
    <g>
      <Box w={0.9} d={0.9} h={40} top="#9aa2ad" left="#727a85" right="#5c636d" />
      <g stroke={EDGE} strokeWidth={1.2}>
        <ellipse cx={cx} cy={cy} rx={8} ry={9} fill="#c9ced6" />
        <path d={`M${cx},${cy - 6} L${cx},${cy + 6} M${cx - 5},${cy} L${cx + 5},${cy}`} />
      </g>
    </g>
  );
}

function Lock({ color = '#f2cf4a', open }) {
  return (
    <g stroke={EDGE} strokeWidth={1.6} strokeLinejoin="round">
      <path d={open ? 'M-10,-36 L-10,-48 A10,10 0 0 1 10,-48 L10,-46' : 'M-10,-36 L-10,-48 A10,10 0 0 1 10,-48 L10,-36'} fill="none" strokeWidth={5} stroke="#8b939e" />
      <path d={open ? 'M-10,-36 L-10,-48 A10,10 0 0 1 10,-48 L10,-46' : 'M-10,-36 L-10,-48 A10,10 0 0 1 10,-48 L10,-36'} fill="none" strokeWidth={2.2} stroke="#c9ced6" />
      <rect x={-17} y={-38} width={34} height={30} rx={5} fill={color} />
      <rect x={-17} y={-38} width={34} height={8} rx={4} fill={shade(color, 0.3)} strokeWidth={0} />
      <circle cx={0} cy={-25} r={3.5} fill="#1d1b18" />
      <path d="M0,-23 L0,-17" strokeWidth={2.6} stroke="#1d1b18" />
    </g>
  );
}

function Doc({ color = '#fffaf2', seal, text }) {
  return (
    <g stroke={EDGE} strokeWidth={SW} strokeLinejoin="round">
      <path d="M-16,-8 L-16,-58 L8,-58 L16,-50 L16,-8 Z" fill={color} />
      <path d="M8,-58 L8,-50 L16,-50" fill="none" />
      <g stroke="#a09a90" strokeWidth={1.4} strokeLinecap="round">
        <path d="M-10,-48 h14 M-10,-41 h20 M-10,-34 h20 M-10,-27 h12" />
      </g>
      {text && (() => {
        const n = [...String(text)].length;
        const fs = Math.max(5, Math.min(8, 26 / (n * 0.62)));
        const fit = n * fs * 0.62 > 26;
        return <text x={0} y={-15} textAnchor="middle" fontSize={fs} fontWeight={800} fill="#1d1b18" stroke="none"
          {...(fit ? { textLength: 26, lengthAdjust: 'spacingAndGlyphs' } : {})}>{text}</text>;
      })()}
      {seal && (
        <g transform="translate(9,-14)">
          <circle r={7} fill={seal === true ? '#e05a4a' : seal} />
          <path d="M-3,0 l2,2 l4,-4" fill="none" stroke="#fff" strokeWidth={1.6} />
        </g>
      )}
    </g>
  );
}

function Card({ color = '#3f78c8' }) {
  return (
    <g stroke={EDGE} strokeWidth={SW} strokeLinejoin="round" transform="translate(0,-26)">
      <rect x={-24} y={-15} width={48} height={30} rx={4} fill={color} transform="skewY(-12)" />
      <rect x={-18} y={-10} width={9} height={7} rx={1.5} fill="#f2cf4a" transform="skewY(-12)" />
      <path d="M-18,4 h28 M-18,9 h16" stroke="#e8eef8" strokeWidth={1.6} transform="skewY(-12)" />
    </g>
  );
}

function Shield({ color = '#cde7a4' }) {
  return (
    <g transform="translate(0,-30)" stroke={EDGE} strokeWidth={1.5} strokeLinejoin="round">
      <path d="M2,-24 L23,-16 C23,7 14,17 2,24 C-10,17 -19,7 -19,-16 Z" fill="var(--ink)" />
      <path d="M0,-27 L21,-19 C21,4 12,14 0,21 C-12,14 -21,4 -21,-19 Z" fill={color} />
      <path d="M-8,-3 L-1,4 L10,-9" fill="none" strokeWidth={2.6} strokeLinecap="round" />
    </g>
  );
}

function Globe() {
  return (
    <g stroke={EDGE} strokeWidth={SW} transform="translate(0,-34)">
      <circle r={26} fill="#a9d3ef" />
      <path d="M-14,-18 C-6,-14 -10,-4 -2,-2 C6,0 4,10 -4,14 C-10,10 -18,4 -20,-6 Z M8,-22 C14,-16 22,-12 22,-2 C16,0 12,-6 8,-8 C4,-12 4,-18 8,-22 Z" fill="#8fc77f" />
      <ellipse rx={26} ry={9} fill="none" stroke="#5e88a8" strokeWidth={0.8} />
      <ellipse rx={10} ry={26} fill="none" stroke="#5e88a8" strokeWidth={0.8} />
    </g>
  );
}

function Car({ color = '#e05a4a' }) {
  return (
    <g>
      <Box w={1.3} d={0.7} h={12} z={5} top={color} left={shade(color, -0.15)} right={shade(color, -0.3)} />
      <Box x={-0.08} w={0.75} d={0.62} h={11} z={17} top={shade(color, 0.15)} left="#bfe1f2" right="#9fc9e2" />
      {[[-0.4, 0.36], [0.42, 0.36]].map(([x, y], i) => { const [cx, cy] = p3(x, y, 5); return <ellipse key={i} cx={cx} cy={cy} rx={5.5} ry={6} fill="#2b2824" stroke={EDGE} strokeWidth={1} />; })}
    </g>
  );
}

function Ship() {
  return (
    <g stroke={EDGE} strokeWidth={SW} strokeLinejoin="round">
      <ellipse cx={0} cy={0} rx={34} ry={13} fill="#9cc6e0" opacity={0.55} />
      <path d="M-30,-14 L26,-14 L18,2 L-24,2 Z" fill="#4a7fc1" />
      <Box x={-0.3} y={0} w={0.6} d={0.4} h={14} z={14} top="#f4efe6" left="#ddd4c6" right="#c7bcab" />
      <path d="M8,-28 L8,-14 M8,-28 L20,-16" fill="none" />
    </g>
  );
}

/** Rótulos de texto puros, sem objeto (um "selo" grande no chão). */
function Badge({ text = '', color = '#f2cf4a' }) {
  const w = text.length * 9 + 26;
  return (
    <g transform="translate(0,-18)">
      <rect x={-w / 2 + 2} y={-13} width={w} height={28} rx={8} fill="var(--ink)" />
      <rect x={-w / 2} y={-15} width={w} height={28} rx={8} fill={color} stroke={EDGE} strokeWidth={1.5} />
      <text x={0} y={4} textAnchor="middle" fontSize={14} fontWeight={800} fill="#1d1b18">{text}</text>
    </g>
  );
}

const SPRITES = {
  person: Person, robot: Robot,
  tower: Tower, router: Router, satellite: Satellite, dish: Dish, cable: Cable,
  servers: Servers, laptop: Laptop, phone: Phone, terminal: Terminal, atm: Atm, miner: Miner, quantum: Quantum, chip: Chip,
  bank: Bank, house: House, shop: Shop, office: Office, factory: Factory, plant: Factory, pylon: Pylon,
  db: Db, cloud: Cloud, hub: Hub, bucket: Bucket, safe: Safe, lock: Lock, doc: Doc, cert: Doc, card: Card,
  shield: Shield, globe: Globe, car: Car, ship: Ship, badge: Badge,
};

/** Altura aproximada (px) de cada sprite, para posicionar balões e âncoras. */
export const HEIGHT = {
  person: 80, robot: 76, tower: 102, router: 46, satellite: 98, dish: 50, cable: 30,
  servers: 70, laptop: 42, phone: 62, terminal: 48, atm: 66, miner: 40, quantum: 106, chip: 16,
  bank: 82, house: 58, shop: 44, office: 90, factory: 96, plant: 96, pylon: 82,
  db: 60, cloud: 62, hub: 56, bucket: 44, safe: 50, lock: 60, doc: 60, cert: 60, card: 48,
  shield: 58, globe: 62, car: 32, ship: 34, badge: 34,
};

/** Objetos que flutuam (não têm sombra no chão). */
const FLOATING = new Set(['hub', 'satellite', 'cloud', 'badge']);
const WIDE = new Set(['bank', 'factory', 'plant', 'house', 'shop', 'office', 'miner', 'ship', 'car']);

export function Sprite({ kind, ...props }) {
  const C = SPRITES[kind];
  if (!C) return null;
  if (kind === 'cert' && props.seal == null) props = { ...props, seal: true };
  return <C {...props} />;
}

/** Sombra macia no chão + anel de destaque quando o objeto está em alerta/ok. */
export function GroundTile({ kind, tone }) {
  if (FLOATING.has(kind)) return null;
  const wide = WIDE.has(kind);
  const rx = wide ? 58 : 30, ry = wide ? 26 : 14;
  const ring = { good: '#5aa05a', bad: '#cf6236', violet: '#8a6cc9' }[tone];
  return (
    <g>
      <ellipse cx={0} cy={2} rx={rx} ry={ry} fill="var(--shadow-soft)" filter="url(#soft)" />
      {ring && <ellipse cx={0} cy={0} rx={rx * 0.85} ry={ry * 0.85} fill={ring} fillOpacity={0.18} stroke={ring} strokeWidth={2} strokeDasharray="5 4" />}
    </g>
  );
}

/* ── ícones das etiquetas ────────────────────────────── */
const ICON_FOR_KIND = {
  person: 'user', robot: 'bot', tower: 'signal', router: 'wifi', satellite: 'sat', dish: 'sat', cable: 'wave',
  servers: 'globe', laptop: 'laptop', phone: 'phone', terminal: 'card', atm: 'card', miner: 'btc', quantum: 'atom', chip: 'chip',
  bank: 'bank', house: 'home', shop: 'shop', office: 'building', factory: 'bolt', plant: 'bolt', pylon: 'bolt',
  db: 'db', cloud: 'cloud', bucket: 'db', safe: 'lock', lock: 'lock', doc: 'doc', cert: 'doc', card: 'card',
  shield: 'shield', globe: 'globe', car: 'car', ship: 'wave',
};
export const iconForKind = (kind) => ICON_FOR_KIND[kind];

export function LabelIcon({ name, size = 1 }) {
  const p = { fill: 'none', stroke: '#1d1b18', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' };
  const g = (children) => <g transform={`scale(${size})`} {...p}>{children}</g>;
  switch (name) {
    case 'user': return g(<><circle cx={0} cy={-2.5} r={2.6} /><path d="M-4.5,5 C-4.5,1 4.5,1 4.5,5" /></>);
    case 'bot': return g(<><rect x={-4.5} y={-3} width={9} height={7} rx={2} /><path d="M0,-3 v-2.5" /><circle cx={-1.8} cy={0.5} r={0.6} fill="#1d1b18" /><circle cx={1.8} cy={0.5} r={0.6} fill="#1d1b18" /></>);
    case 'signal': return g(<path d="M-4,4 v-1.5 M-1.3,4 v-4 M1.3,4 v-6.5 M4,4 v-9" />);
    case 'wifi': return g(<><path d="M-5,-1 a7,7 0 0 1 10,0 M-3,1.5 a4,4 0 0 1 6,0" /><circle cx={0} cy={4} r={0.8} fill="#1d1b18" /></>);
    case 'sat': return g(<><circle r={4.5} /><path d="M-4.5,0 h9 M0,-4.5 c-2,2.5 -2,6.5 0,9 c2,-2.5 2,-6.5 0,-9" /></>);
    case 'globe': return g(<><circle r={4.5} /><path d="M-4.5,0 h9 M0,-4.5 c-2.4,2.5 -2.4,6.5 0,9 c2.4,-2.5 2.4,-6.5 0,-9" /></>);
    case 'laptop': return g(<path d="M-3.5,-3 h7 v5 h-7 z M-5,3.5 h10" />);
    case 'phone': return g(<><rect x={-2.8} y={-4.5} width={5.6} height={9} rx={1.2} /><path d="M-0.6,3 h1.2" /></>);
    case 'card': return g(<><rect x={-5} y={-3.5} width={10} height={7} rx={1.2} /><path d="M-5,-1 h10" /></>);
    case 'btc': return g(<><circle r={4.8} fill="#1d1b18" stroke="none" /><text x={0} y={2.6} textAnchor="middle" fontSize={7} fontWeight={900} fill="#fff" stroke="none">₿</text></>);
    case 'atom': return g(<><ellipse rx={5} ry={2} /><ellipse rx={5} ry={2} transform="rotate(60)" /><ellipse rx={5} ry={2} transform="rotate(-60)" /></>);
    case 'chip': return g(<><rect x={-3} y={-3} width={6} height={6} rx={1} /><path d="M-1,-3 v-2 M1,-3 v-2 M-1,3 v2 M1,3 v2" /></>);
    case 'bank': return g(<><circle r={4.8} fill="#1d1b18" stroke="none" /><text x={0} y={2.6} textAnchor="middle" fontSize={7} fontWeight={900} fill="#fff" stroke="none">$</text></>);
    case 'home': return g(<path d="M-4.5,0 L0,-4.5 L4.5,0 M-3,-1 v5 h6 v-5" />);
    case 'shop': return g(<path d="M-4.5,-1 h9 l-1,-3 h-7 z M-3.5,-1 v5 h7 v-5" />);
    case 'building': return g(<path d="M-3.5,4.5 v-9 h7 v9 M-1.5,-2.5 h0.1 M1.5,-2.5 h0.1 M-1.5,0.5 h0.1 M1.5,0.5 h0.1" />);
    case 'bolt': return g(<path d="M1,-5 L-3,1 h3 l-1,4 l4,-6 h-3 z" fill="#1d1b18" />);
    case 'db': return g(<><ellipse cx={0} cy={-3} rx={4} ry={1.6} /><path d="M-4,-3 v6 c0,2 8,2 8,0 v-6" /></>);
    case 'cloud': return g(<path d="M-4,3 c-2.5,0 -2.5,-3.5 0,-3.5 c0,-3 5,-3.5 5.5,-0.5 c2.5,-0.5 3.5,4 0.5,4 z" />);
    case 'lock': return g(<><rect x={-3.8} y={-1} width={7.6} height={5.5} rx={1} /><path d="M-2.2,-1 v-1.8 a2.2,2.2 0 0 1 4.4,0 v1.8" /></>);
    case 'doc': return g(<path d="M-3.5,-4.5 h5 l2,2 v7 h-7 z M-1.5,0 h3 M-1.5,2 h3" />);
    case 'shield': return g(<path d="M0,-5 L4,-3.5 C4,1 2,3.5 0,5 C-2,3.5 -4,1 -4,-3.5 Z" />);
    case 'car': return g(<path d="M-5,2 v-2 l2,-3 h6 l2,3 v2 z M-3,3.5 h0.1 M3,3.5 h0.1" />);
    case 'wave': return g(<path d="M-5,1 c1.5,-3 3,-3 5,0 c2,3 3.5,3 5,0" />);
    case 'eye': return g(<><path d="M-5,0 C-2.5,-4 2.5,-4 5,0 C2.5,4 -2.5,4 -5,0 Z" /><circle r={1.4} fill="#1d1b18" /></>);
    case 'key': return g(<><circle cx={-2.5} cy={0} r={2.3} /><path d="M-0.2,0 h5.2 M3.5,0 v2" /></>);
    case 'warn': return g(<><path d="M0,-4.5 L4.8,4 h-9.6 z" /><path d="M0,-1.2 v2.2 M0,2.6 h0.1" /></>);
    case 'net': return g(<><rect x={-1.8} y={-6} width={3.6} height={3.2} rx={0.6} /><rect x={-6.4} y={2.6} width={3.6} height={3.2} rx={0.6} /><rect x={2.8} y={2.6} width={3.6} height={3.2} rx={0.6} /><path d="M0,-2.8 v2.6 M-4.6,2.6 v-2.6 h9.2 v2.6" /></>);
    default: return null;
  }
}

/* ── pacotes (o que viaja pelas linhas) ──────────────── */
function Envelope({ fill = '#fffaf2', flap = 'none', lines = true }) {
  return (
    <g stroke={EDGE} strokeWidth={1.2} strokeLinejoin="round">
      {lines && (
        <g>
          <rect x={-7.5} y={-12} width={15} height={11} rx={1} fill="#ffffff" />
          <path d="M-5,-9 h10 M-5,-6 h10 M-5,-3 h6" stroke="#9a9388" strokeWidth={1} />
        </g>
      )}
      <rect x={-10.5} y={-7} width={21} height={14} rx={2} fill={fill} />
      <path d="M-10.5,-6 L0,1.5 L10.5,-6" fill={flap} />
    </g>
  );
}

export function PacketIcon({ kind, text, size = 1 }) {
  const t = `scale(${size})`;
  switch (kind) {
    case 'locked':
      return (
        <g transform={t}>
          <Envelope fill="#8fcf86" lines={false} flap="#7fc278" />
          <g transform="translate(0,1)" stroke={EDGE} strokeWidth={1.1}>
            <circle r={4.6} fill="#c9493a" />
            <path d="M-1.8,-0.2 v-1.2 a1.8,1.8 0 0 1 3.6,0 v1.2 M-2.4,-0.2 h4.8 v3 h-4.8 z" fill="#f2cf4a" strokeWidth={0.8} />
          </g>
        </g>
      );
    case 'key':
      return (
        <g transform={t} stroke={EDGE} strokeWidth={1.2}>
          <circle cx={-6} cy={0} r={5.5} fill="#f2cf4a" />
          <circle cx={-6} cy={0} r={1.8} fill="var(--sheet)" />
          <path d="M-0.5,-1.6 h12 v3.2 h-2 v3.2 h-2.6 v-3.2 h-7.4 z" fill="#f2cf4a" strokeLinejoin="round" />
        </g>
      );
    case 'coin':
    case 'btc':
      return (
        <g transform={t} stroke={EDGE} strokeWidth={1.2}>
          <circle r={8.5} fill="#f2c14a" />
          <circle r={6} fill="none" stroke="#c99a2a" strokeWidth={1} />
          <text y={3} textAnchor="middle" fontSize={kind === 'btc' ? 9 : 7} fontWeight={900} fill="#5a3d08" stroke="none">{kind === 'btc' ? '₿' : 'R$'}</text>
        </g>
      );
    case 'garbled':
      return (
        <g transform={t} stroke={EDGE} strokeWidth={1.2}>
          <rect x={-10.5} y={-7} width={21} height={14} rx={2} fill="#cbbfae" />
          <text y={3.2} textAnchor="middle" fontSize={8} fontWeight={800} fill="#5f5850" stroke="none">#%&?</text>
        </g>
      );
    case 'bad':
      return <g transform={t}><Envelope fill="#f5a99a" flap="#ee8f7e" /><g transform="translate(8,-9)" stroke={EDGE} strokeWidth={1}><circle r={4.5} fill="#e05a4a" /><path d="M0,-2 v2 M0,2 h0.1" stroke="#fff" strokeWidth={1.4} /></g></g>;
    case 'ping':
      return (
        <g transform={t}>
          <circle r={5} fill="#7fc278" stroke={EDGE} strokeWidth={1.2} />
          <circle className="anim-ping" r={5} fill="none" stroke="#5aa05a" strokeWidth={1.6} />
        </g>
      );
    case 'block':
      return (
        <g transform={t} stroke={EDGE} strokeWidth={1.1} strokeLinejoin="round">
          <polygon points="0,-10 10,-5 0,0 -10,-5" fill="#f2c867" />
          <polygon points="-10,-5 0,0 0,10 -10,5" fill="#d9a43a" />
          <polygon points="10,-5 0,0 0,10 10,5" fill="#b8862a" />
        </g>
      );
    case 'card':
      return (
        <g transform={t} stroke={EDGE} strokeWidth={1.1}>
          <rect x={-10} y={-6.5} width={20} height={13} rx={2} fill="#3f78c8" />
          <rect x={-7} y={-3.5} width={5} height={4} rx={0.8} fill="#f2cf4a" strokeWidth={0.7} />
        </g>
      );
    case 'bug':
      return (
        <g transform={t} stroke={EDGE} strokeWidth={1.1}>
          <ellipse rx={6} ry={7.5} fill="#e05a4a" />
          <path d="M-6,-2 l-4,-2 M6,-2 l4,-2 M-6,3 l-4,2 M6,3 l4,2 M0,-7.5 v15" fill="none" />
        </g>
      );
    case 'code':
    case 'text': {
      const s = text || '';
      const w = s.length * 6.6 + 14;
      return (
        <g transform={t}>
          <rect x={-w / 2 + 1.5} y={-7.5} width={w} height={17} rx={5} fill="var(--ink)" />
          <rect x={-w / 2} y={-9.5} width={w} height={17} rx={5} fill={kind === 'code' ? '#f2cf4a' : '#fffaf2'} stroke={EDGE} strokeWidth={1.2} />
          <text y={3} textAnchor="middle" fontSize={11} fontWeight={800} fill="#1d1b18">{s}</text>
        </g>
      );
    }
    default: // plain: envelope aberto com a carta aparecendo
      return <g transform={t}><Envelope /></g>;
  }
}

export const PACKET_LABEL = {
  plain: 'mensagem legível',
  locked: 'mensagem cifrada',
  key: 'chave',
  coin: 'dinheiro',
  btc: 'bitcoin',
  garbled: 'ruído (sem chave)',
  bad: 'mensagem adulterada',
  code: 'código / segredo',
  text: 'dado',
  ping: 'sinal',
  block: 'bloco',
  card: 'dados do cartão',
  bug: 'código malicioso',
};
