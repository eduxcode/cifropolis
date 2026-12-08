export const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** Remove acentos e passa para maiúsculas (o alfabeto das cifras clássicas). */
export const clean = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();

export function caesar(text, shift) {
  const k = ((shift % 26) + 26) % 26;
  return clean(text).replace(/[A-Z]/g, (c) => ALPHA[(c.charCodeAt(0) - 65 + k) % 26]);
}

export function vigenere(text, key, decrypt = false) {
  const k = clean(key).replace(/[^A-Z]/g, '');
  if (!k) return clean(text);
  let j = 0;
  return clean(text).replace(/[A-Z]/g, (c) => {
    const s = k.charCodeAt(j++ % k.length) - 65;
    return ALPHA[(c.charCodeAt(0) - 65 + (decrypt ? 26 - s : s)) % 26];
  });
}

export async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function hexToBits(hex) {
  return hex.split('').flatMap((h) => parseInt(h, 16).toString(2).padStart(4, '0').split('').map(Number));
}

export function freqs(text) {
  const counts = Array(26).fill(0);
  let total = 0;
  for (const c of clean(text)) {
    const i = c.charCodeAt(0) - 65;
    if (i >= 0 && i < 26) { counts[i]++; total++; }
  }
  return counts.map((n) => (total ? n / total : 0));
}

// Frequência aproximada das letras em textos em português (%), sem acentos.
export const PT_FREQ = [
  14.6, 1.0, 3.9, 5.0, 12.6, 1.0, 1.3, 1.3, 6.2, 0.4, 0.02, 2.8, 4.7,
  5.0, 10.7, 2.5, 1.2, 6.5, 7.8, 4.3, 4.6, 1.7, 0.04, 0.2, 0.01, 0.5,
].map((x) => x / 100);

/** Frequência das letras em inglês (A–Z), para a análise de frequência em EN. */
export const EN_FREQ = [
  8.2, 1.5, 2.8, 4.3, 12.7, 2.2, 2.0, 6.1, 7.0, 0.15, 0.77, 4.0, 2.4,
  6.7, 7.5, 1.9, 0.095, 6.0, 6.3, 9.1, 2.8, 0.98, 2.4, 0.15, 2.0, 0.074,
].map((x) => x / 100);

export function modpow(base, exp, mod) {
  let r = 1n, b = BigInt(base) % BigInt(mod), e = BigInt(exp);
  const m = BigInt(mod);
  while (e > 0n) {
    if (e & 1n) r = (r * b) % m;
    b = (b * b) % m;
    e >>= 1n;
  }
  return Number(r);
}
