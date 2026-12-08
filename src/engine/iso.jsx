// Projeção isométrica 2:1 e primitivas de desenho.
export const TW = 34; // meia largura do ladrilho (px)
export const TH = 17; // meia altura do ladrilho (px)

/** grade (gx, gy) → tela (x, y) */
export const iso = (gx, gy) => [(gx - gy) * TW, (gx + gy) * TH];
/** ponto 3D local: x, y em ladrilhos; z em px para cima */
export const p3 = (x, y, z = 0) => [(x - y) * TW, (x + y) * TH - z];
export const pts = (arr) => arr.map(([x, y, z]) => p3(x, y, z).map((n) => n.toFixed(1)).join(',')).join(' ');

export const SW = 1.3; // espessura do traço

/** Caixa isométrica centrada em (x, y), apoiada em z. Desenha as 3 faces visíveis. */
export function Box({ x = 0, y = 0, z = 0, w, d, h, top, left, right, stroke = 'var(--edge)', children }) {
  const x0 = x - w / 2, y0 = y - d / 2, x1 = x0 + w, y1 = y0 + d, z1 = z + h;
  return (
    <g stroke={stroke} strokeWidth={SW} strokeLinejoin="round">
      <polygon points={pts([[x0, y1, z], [x1, y1, z], [x1, y1, z1], [x0, y1, z1]])} fill={left} />
      <polygon points={pts([[x1, y0, z], [x1, y1, z], [x1, y1, z1], [x1, y0, z1]])} fill={right} />
      <polygon points={pts([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]])} fill={top} />
      {children}
    </g>
  );
}

/** Ladrilho do chão (losango). */
export function Tile({ w = 1.4, d = 1.4, fill = 'var(--tile)', stroke = 'var(--line-strong)', dash }) {
  const x0 = -w / 2, y0 = -d / 2, x1 = w / 2, y1 = d / 2;
  return (
    <polygon
      points={pts([[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]])}
      fill={fill}
      stroke={stroke}
      strokeWidth={1}
      strokeDasharray={dash}
    />
  );
}

/** Pílula com sombra chapada (rótulos e balões). Largura calculada pela fonte mono. */
export function Pill({ x, y, text, fill = 'var(--sheet)', color = 'var(--ink)', stroke = 'var(--ink)', size = 11.5, bold = 600, icon }) {
  const cw = size * 0.6;
  const w = text.length * cw + 20 + (icon ? 14 : 0);
  const h = size + 11;
  return (
    <g transform={`translate(${x - w / 2},${y - h / 2})`}>
      <rect x={1.5} y={2.5} width={w} height={h} rx={h / 2} fill="var(--ink)" opacity={0.9} />
      <rect width={w} height={h} rx={h / 2} fill={fill} stroke={stroke} strokeWidth={1.3} />
      {icon && <g transform={`translate(11,${h / 2})`}>{icon}</g>}
      <text x={10 + (icon ? 14 : 0)} y={h / 2 + size * 0.36} fontSize={size} fontWeight={bold} fill={color}>
        {text}
      </text>
    </g>
  );
}
