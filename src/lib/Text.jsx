// Formatação mínima e segura: **negrito**, _itálico_ / *itálico*, `código`. Sem HTML cru.
const RE = /(\*\*[^*]+\*\*|`[^`]+`|_[^_]+_|\*[^*\s][^*]*\*)/g;

export default function Text({ children }) {
  const parts = String(children).split(RE);
  return parts.map((p, i) => {
    if (p.startsWith('**') && p.endsWith('**')) return <strong key={i}>{p.slice(2, -2)}</strong>;
    if (p.startsWith('`') && p.endsWith('`')) return <code key={i}>{p.slice(1, -1)}</code>;
    if ((p.startsWith('_') && p.endsWith('_')) || (p.startsWith('*') && p.endsWith('*') && p.length > 2)) return <em key={i}>{p.slice(1, -1)}</em>;
    return p;
  });
}
