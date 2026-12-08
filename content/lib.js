// Ajudantes para escrever lições como dados, com pouco código.
// Usado tanto pelas lições grátis (navegador) quanto pelas Pro (servidor).

/** Posição em "coordenadas de tela": sx anda para a direita (34 px), sy para baixo (17 px). */
export const at = (sx, sy) => [(sx + sy) / 2, (sy - sx) / 2];

/** Elenco fixo do curso: mesma aparência em todas as lições. */
export const CAST = {
  ana: { color: 'teal', hair: 'long', hairColor: 'brown', item: 'phone' },
  beto: { color: 'blue', hair: 'short', hairColor: 'black', skin: 'tan' },
  eva: { color: 'violet', hair: 'bun', hairColor: 'black', acc: 'headset' },
  mario: { color: 'rust', hair: 'short', hairColor: 'black', acc: 'hood' },
  carla: { color: 'amber', hair: 'curly', hairColor: 'black', skin: 'brown' },
  dona: { color: 'pink', hair: 'bun', hairColor: 'gray', skin: 'tan', acc: 'glasses' },
  gerente: { color: 'navy', hair: 'short', hairColor: 'brown', acc: 'tie' },
  dev: { color: 'green', hair: 'curly', hairColor: 'brown', skin: 'tan', acc: 'glasses', item: 'laptop' },
  golpista: { color: 'red', hair: 'short', hairColor: 'black', acc: 'mask', item: 'phone' },
};

const TONE = { eva: 'violet', mario: 'bad', golpista: 'bad' };

/** Uma pessoa do elenco (ou com props próprias). */
export function person(id, sx, sy, label, who = id, extra = {}) {
  const props = typeof who === 'string' ? { ...CAST[who] } : who;
  return { id, kind: 'person', at: at(sx, sy), label, props, tone: typeof who === 'string' ? TONE[who] : undefined, ...extra };
}

/** Qualquer objeto: node('bank', 'bank', 6, 0, 'banco da Ana', { show: 2 }) */
export function node(id, kind, sx, sy, label, extra = {}) {
  const { props, ...rest } = extra;
  return { id, kind, at: at(sx, sy), label, props, ...rest };
}

/** Ligação: edge('a-b', 'a', 'b', { style: 'dashed', show: 2 }) */
export const edge = (id, a, b, extra = {}) => ({ id, a, b, ...extra });

/** Pacote andando: flow('a-b', 'locked', { text, speed, rev }) */
export const flow = (e, k = 'plain', extra = {}) => ({ e, k, ...extra });

/** Balão sobre um objeto. */
export const tag = (n, t, tone = 'info', extra = {}) => ({ n, t, tone, ...extra });

/** Aviso lateral. */
export const note = (tone, title, text) => ({ tone, title, text });
