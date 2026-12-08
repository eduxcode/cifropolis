// Conteúdo em inglês: os dicionários (catálogo + módulos grátis + desafios grátis) só são baixados
// quando o idioma é EN. O inglês das lições Pro vem pronto do servidor (/api/content?lang=en).
import { useEffect, useState } from 'react';
import { useLang } from './i18n.js';
import { localizeLesson } from '../../content/i18n.js';

let dict = null;
let loading = null;
const loadDict = () => (loading ||= Promise.all([
  import('../../content/en/catalog.js'),
  import('../../content/en/m1.js'),
  import('../../content/en/m2.js'),
  import('../../content/en/m3.js'),
  import('../../content/en/m4.js'),
  import('../../content/en/challenges.js'),
]).then((ms) => {
  const d = Object.assign({}, ...ms.slice(0, 5).map((m) => m.default));
  d.__ch = ms[5].default; // desafios: versão inglesa inteira (respostas mudam junto com o texto)
  dict = d;
  return d;
}));

/** Dicionário PT→EN do conteúdo público, ou null em português. */
export function useContentDict() {
  const lang = useLang();
  const [, setTick] = useState(0);
  useEffect(() => {
    if (lang === 'en' && !dict) loadDict().then(() => setTick((n) => n + 1));
  }, [lang]);
  return lang === 'en' ? dict : null;
}

/** Traduz um texto do catálogo (título, resumo…) quando há dicionário. */
export const tc = (d, s) => (d && typeof s === 'string' && d[s] != null ? d[s] : s);

export { localizeLesson };

/** Desafio grátis na versão inglesa (substitui história, pergunta, dados e hash da resposta). */
export const localizeChallenge = (c, d) => (c && d?.__ch?.[c.id] ? { ...c, ...d.__ch[c.id] } : c);

/** Metadados de lição/desafio do catálogo traduzidos (título, resumo, teaser, módulo). */
export function localizeMeta(m, d) {
  if (!d || !m) return m;
  return {
    ...m,
    title: tc(d, m.title),
    summary: tc(d, m.summary),
    teaser: m.teaser?.map((s) => tc(d, s)),
    module: m.module && { ...m.module, title: tc(d, m.module.title), summary: tc(d, m.module.summary) },
  };
}
